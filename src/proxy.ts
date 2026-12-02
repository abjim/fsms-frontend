import { NextRequest, NextResponse } from "next/server";
import { decodeAccessToken } from "@/lib/auth-server";
import { BACKEND_BASE_URL, ROLE_DASHBOARD_HOME } from "@/lib/constants";
import { COOKIE_NAMES } from "@/lib/cookies";
import type { ApiResponse, UserRole } from "@/types/api";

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
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<{ accessToken: string }>;
    return json.data?.accessToken ?? null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  const refreshToken = request.cookies.get(COOKIE_NAMES.REFRESH_TOKEN)?.value;

  let session = decodeAccessToken(accessToken);
  let refreshedAccessToken: string | null = null;

  if (!session && refreshToken) {
    refreshedAccessToken = await tryRefreshInProxy(refreshToken);
    if (refreshedAccessToken) {
      session = decodeAccessToken(refreshedAccessToken);
    }
  }

  const isAuthPage = AUTH_PAGES.some((path) => pathname.startsWith(path));
  if (isAuthPage && session) {
    const redirectRes = NextResponse.redirect(
      new URL(ROLE_DASHBOARD_HOME[session.role], request.url),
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

  const response = NextResponse.next();
  if (refreshedAccessToken) {
    response.cookies.set(COOKIE_NAMES.ACCESS_TOKEN, refreshedAccessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return response;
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
