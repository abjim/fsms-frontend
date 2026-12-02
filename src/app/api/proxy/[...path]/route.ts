import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { decodeAccessToken } from "@/lib/auth-server";
import { clearAuthCookies, COOKIE_NAMES } from "@/lib/cookies";
import { BACKEND_BASE_URL } from "@/lib/server-env";
import type { ApiResponse, UserRole } from "@/types/api";

const ALLOWED_TOP_LEVEL_RESOURCES = new Set([
  "admin",
  "auth",
  "categories",
  "invoices",
  "payments",
  "reviews",
  "service-reports",
  "service-requests",
  "technicians",
  "users",
  "work-orders",
]);

const SEGMENT_PATTERN = /^[a-zA-Z0-9._@-]+$/;

function getRequiredRoles(path: string[], method: string): UserRole[] | null {
  if (path[0] === "admin") return ["ADMIN"];
  if (path[0] === "categories" && method !== "GET") return ["ADMIN"];
  if (path[0] === "invoices" && path[1] === "generate") return ["ADMIN"];
  if (path[0] === "work-orders" && path[1] === "assign") return ["ADMIN"];
  if (
    path[0] === "technicians" &&
    (path[1] === "status" || path[1] === "availability")
  ) {
    return ["TECHNICIAN"];
  }
  if (path[0] === "service-reports" && method === "POST") {
    return ["TECHNICIAN"];
  }
  if (path[0] === "reviews" && method === "POST") {
    return ["CUSTOMER"];
  }
  return null;
}

async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/v1/auth/refresh-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `refreshToken=${encodeURIComponent(refreshToken)}`,
      },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<{ accessToken: string }>;
    return json.data?.accessToken ?? null;
  } catch {
    return null;
  }
}

function sanitizeJsonPayload(payload: unknown): unknown {
  if (!payload || typeof payload !== "object") return payload;
  const copy = { ...(payload as Record<string, unknown>) };
  delete copy.stack;
  if ("errorSources" in copy && copy.statusCode === 500) {
    delete copy.errorSources;
  }
  return copy;
}

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;

  if (
    !path ||
    path.length === 0 ||
    path.length > 6 ||
    path.some((segment) => segment.includes("..") || !SEGMENT_PATTERN.test(segment))
  ) {
    return NextResponse.json(
      { success: false, statusCode: 400, message: "Invalid API path", errors: [] },
      { status: 400 },
    );
  }

  const joinedPath = path.join("/");
  if (!ALLOWED_TOP_LEVEL_RESOURCES.has(path[0])) {
    return NextResponse.json(
      { success: false, statusCode: 404, message: "API route not found", errors: [] },
      { status: 404 },
    );
  }

  const isBlockedPaymentCallback =
    path[0] === "payments" &&
    (path[1] === "ssl" || joinedPath === "payments/webhook");
  const isBlockedAuthRoute =
    path[0] === "auth" && joinedPath !== "auth/change-password";

  if (isBlockedPaymentCallback || isBlockedAuthRoute) {
    return NextResponse.json(
      { success: false, statusCode: 403, message: "Access denied for this endpoint", errors: [] },
      { status: 403 },
    );
  }

  const isPublicGet =
    request.method === "GET" &&
    (path[0] === "categories" ||
      path[0] === "technicians" ||
      (path[0] === "reviews" && path[1] === "technician"));

  const cookieStore = await cookies();
  let accessToken = cookieStore.get(COOKIE_NAMES.ACCESS_TOKEN)?.value ?? null;
  const refreshToken = cookieStore.get(COOKIE_NAMES.REFRESH_TOKEN)?.value ?? null;
  let refreshedToken: string | null = null;

  if (!isPublicGet) {
    if (!accessToken && !refreshToken) {
      return NextResponse.json(
        { success: false, statusCode: 401, message: "Authentication required", errors: [] },
        { status: 401 },
      );
    }

    let decoded = decodeAccessToken(accessToken);
    if (!decoded && refreshToken) {
      refreshedToken = await refreshAccessToken(refreshToken);
      if (refreshedToken) {
        accessToken = refreshedToken;
        decoded = decodeAccessToken(refreshedToken);
      }
    }

    if (!decoded) {
      const unauthRes = NextResponse.json(
        { success: false, statusCode: 401, message: "Session expired or invalid", errors: [] },
        { status: 401 },
      );
      clearAuthCookies(unauthRes);
      return unauthRes;
    }

    const requiredRoles = getRequiredRoles(path, request.method);
    if (requiredRoles && !requiredRoles.includes(decoded.role)) {
      return NextResponse.json(
        { success: false, statusCode: 403, message: "Insufficient permissions", errors: [] },
        { status: 403 },
      );
    }
  }

  const targetUrl = new URL(`${BACKEND_BASE_URL}/api/v1/${joinedPath}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const rawBody = hasBody ? await request.text() : undefined;

  const forwardRequest = (token: string | null) => {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    if (hasBody && rawBody) {
      headers["Content-Type"] =
        request.headers.get("content-type") || "application/json";
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return fetch(targetUrl.toString(), {
      method: request.method,
      headers,
      body: hasBody && rawBody ? rawBody : undefined,
      cache: "no-store",
    });
  };

  try {
    let backendRes = await forwardRequest(accessToken);

    if (backendRes.status === 401 && refreshToken && !refreshedToken) {
      refreshedToken = await refreshAccessToken(refreshToken);
      if (refreshedToken) {
        accessToken = refreshedToken;
        backendRes = await forwardRequest(accessToken);
      }
    }

    const contentType = backendRes.headers.get("content-type") || "";
    const rawPayload = contentType.includes("application/json")
      ? await backendRes.json()
      : {
          success: backendRes.ok,
          statusCode: backendRes.status,
          message: backendRes.ok ? "Request completed" : "Request failed",
          data: null,
        };

    const data = sanitizeJsonPayload(rawPayload);
    const response = NextResponse.json(data, { status: backendRes.status });

    if (refreshedToken) {
      response.cookies.set(COOKIE_NAMES.ACCESS_TOKEN, refreshedToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    } else if (backendRes.status === 401 && !refreshToken) {
      clearAuthCookies(response);
    }

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        statusCode: 502,
        message: "Failed to reach upstream service",
        errors: [],
      },
      { status: 502 },
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
