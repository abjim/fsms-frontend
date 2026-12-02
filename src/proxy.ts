import { NextRequest, NextResponse } from "next/server";
import { decodeAccessToken } from "@/lib/auth-server";
import { ROLE_DASHBOARD_HOME } from "@/lib/constants";
import { clearAuthCookies, COOKIE_NAMES } from "@/lib/cookies";
import { BACKEND_BASE_URL } from "@/lib/server-env";
import type { ApiResponse, User, UserRole } from "@/types/api";

const ROLE_ROUTE_RULES: Array<{ prefix: string; role: UserRole }> = [
  { prefix: "/admin", role: "ADMIN" },
  { prefix: "/dashboard", role: "CUSTOMER" },
  { prefix: "/provider", role: "TECHNICIAN" },
];

const AUTH_PAGES = ["/login", "/register"];

async function tryRefreshInProxy(refreshToken: string): Promise<string | null> {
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

async function verifySessionRoleOnBackend(token: string): Promise<UserRole | null> {
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/v1/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<User>;
    if (!json.data || json.data.status !== "ACTIVE") return null;
    return json.data.role;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  const refreshToken = request.cookies.get(COOKIE_NAMES.REFRESH_TOKEN)?.value;

  let session = decodeAccessToken(accessToken);
  let activeToken = session ? accessToken : undefined;
  let refreshedAccessToken: string | null = null;

  if (!session && refreshToken) {
    refreshedAccessToken = await tryRefreshInProxy(refreshToken);
    if (refreshedAccessToken) {
      session = decodeAccessToken(refreshedAccessToken);
      activeToken = refreshedAccessToken;
    }
  }

  const isAuthPage = AUTH_PAGES.some((path) => pathname.startsWith(path));
  if (isAuthPage && session && activeToken) {
    const verifiedRole = await verifySessionRoleOnBackend(activeToken);
    if (verifiedRole) {
      const redirectRes = NextResponse.redirect(
        new URL(ROLE_DASHBOARD_HOME[verifiedRole], request.url),
      );
      if (refreshedAccessToken) {
        redirectRes.cookies.set(COOKIE_NAMES.ACCESS_TOKEN, refreshedAccessToken, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
        });
      }
      return redirectRes;
    }

    const clearedRes = NextResponse.next();
    clearAuthCookies(clearedRes);
    return clearedRes;
  }

  const matchedRule = ROLE_ROUTE_RULES.find((rule) =>
    pathname.startsWith(rule.prefix),
  );
  const requiresAuth = Boolean(matchedRule) || pathname.startsWith("/payment");

  if (requiresAuth && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (matchedRule && session && session.role !== matchedRule.role) {
    return NextResponse.redirect(
      new URL(ROLE_DASHBOARD_HOME[session.role], request.url),
    );
  }

  if (refreshedAccessToken) {
    const requestHeaders = new Headers(request.headers);
    const updatedCookies = request.cookies
      .getAll()
      .filter((cookie) => cookie.name !== COOKIE_NAMES.ACCESS_TOKEN);
    const cookieHeader = [
      ...updatedCookies.map((cookie) => `${cookie.name}=${cookie.value}`),
      `${COOKIE_NAMES.ACCESS_TOKEN}=${refreshedAccessToken}`,
    ].join("; ");
    requestHeaders.set("cookie", cookieHeader);

    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    response.cookies.set(COOKIE_NAMES.ACCESS_TOKEN, refreshedAccessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    {
      source:
        "/((?!api|_next/static|_next/image|images|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
