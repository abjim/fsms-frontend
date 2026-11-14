import type { NextResponse } from "next/server";
import type { UserRole } from "@/types/api";

export const COOKIE_NAMES = {
  ACCESS_TOKEN: "fsms_access_token",
  REFRESH_TOKEN: "fsms_refresh_token",
  ROLE: "fsms_role",
  USER_NAME: "fsms_user_name",
} as const;

const isProd = process.env.NODE_ENV === "production";

export function setAuthCookies(
  response: NextResponse,
  params: {
    accessToken: string;
    refreshToken?: string | null;
    role: UserRole;
    name: string;
  },
) {
  response.cookies.set(COOKIE_NAMES.ACCESS_TOKEN, params.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  if (params.refreshToken) {
    response.cookies.set(COOKIE_NAMES.REFRESH_TOKEN, params.refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  response.cookies.set(COOKIE_NAMES.ROLE, params.role, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  response.cookies.set(COOKIE_NAMES.USER_NAME, params.name, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookies(response: NextResponse) {
  Object.values(COOKIE_NAMES).forEach((name) => {
    response.cookies.set(name, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 0,
    });
  });
}

export function extractRefreshTokenFromHeaders(headers: Headers): string | null {
  const setCookies =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : [headers.get("set-cookie") || ""];

  for (const cookieStr of setCookies) {
    const match = cookieStr.match(/(?:^|,\s*)refreshToken=([^;]+)/);
    if (match?.[1]) {
      return decodeURIComponent(match[1]);
    }
  }
  return null;
}
