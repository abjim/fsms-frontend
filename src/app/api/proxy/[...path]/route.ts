import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/lib/constants";
import { clearAuthCookies, COOKIE_NAMES } from "@/lib/cookies";
import type { ApiResponse } from "@/types/api";

async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/v1/auth/refresh-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `refreshToken=${encodeURIComponent(refreshToken)}`,
      },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<{ accessToken: string }>;
    return json.data?.accessToken ?? null;
  } catch {
    return null;
  }
}

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;

  if (!path || path.length === 0 || path.some((segment) => segment.includes(".."))) {
    return NextResponse.json(
      { success: false, statusCode: 400, message: "Invalid API path", errors: [] },
      { status: 400 },
    );
  }

  const targetUrl = new URL(
    `${BACKEND_BASE_URL}/api/v1/${path.join("/")}`,
  );
  request.nextUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });

  const cookieStore = await cookies();
  let accessToken = cookieStore.get(COOKIE_NAMES.ACCESS_TOKEN)?.value ?? null;
  const refreshToken = cookieStore.get(COOKIE_NAMES.REFRESH_TOKEN)?.value ?? null;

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
    let refreshedToken: string | null = null;

    if (backendRes.status === 401 && refreshToken) {
      refreshedToken = await refreshAccessToken(refreshToken);
      if (refreshedToken) {
        accessToken = refreshedToken;
        backendRes = await forwardRequest(accessToken);
      }
    }

    const contentType = backendRes.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await backendRes.json()
      : {
          success: backendRes.ok,
          statusCode: backendRes.status,
          message: await backendRes.text(),
          data: null,
        };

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
        message: "Failed to communicate with FSMS backend server",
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
