import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/lib/server-env";
import { clearAuthCookies, COOKIE_NAMES, setAuthCookies } from "@/lib/cookies";
import type { ApiResponse, User } from "@/types/api";

async function tryRefreshToken(refreshToken: string): Promise<string | null> {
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

export async function GET() {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get(COOKIE_NAMES.ACCESS_TOKEN)?.value ?? null;
  const refreshToken = cookieStore.get(COOKIE_NAMES.REFRESH_TOKEN)?.value ?? null;

  if (!accessToken && !refreshToken) {
    return NextResponse.json(
      { success: false, statusCode: 401, message: "Not authenticated", errors: [] },
      { status: 401 },
    );
  }

  let refreshedToken: string | null = null;

  if (!accessToken && refreshToken) {
    refreshedToken = await tryRefreshToken(refreshToken);
    accessToken = refreshedToken;
  }

  if (!accessToken) {
    const res = NextResponse.json(
      { success: false, statusCode: 401, message: "Session expired", errors: [] },
      { status: 401 },
    );
    clearAuthCookies(res);
    return res;
  }

  let profileRes = await fetch(`${BACKEND_BASE_URL}/api/v1/users/me`, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
    cache: "no-store",
  });

  if (profileRes.status === 401 && refreshToken) {
    refreshedToken = await tryRefreshToken(refreshToken);
    if (refreshedToken) {
      accessToken = refreshedToken;
      profileRes = await fetch(`${BACKEND_BASE_URL}/api/v1/users/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
        cache: "no-store",
      });
    }
  }

  if (!profileRes.ok) {
    const res = NextResponse.json(
      { success: false, statusCode: 401, message: "Session expired", errors: [] },
      { status: 401 },
    );
    clearAuthCookies(res);
    return res;
  }

  const profileJson = (await profileRes.json()) as ApiResponse<User>;
  const response = NextResponse.json(profileJson, { status: 200 });

  if (refreshedToken && profileJson.data) {
    setAuthCookies(response, {
      accessToken: refreshedToken,
      refreshToken,
      role: profileJson.data.role,
      name: profileJson.data.name,
    });
  }

  return response;
}
