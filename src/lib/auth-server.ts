import "server-only";
import { decodeJwt } from "jose";
import { cookies } from "next/headers";
import { COOKIE_NAMES } from "@/lib/cookies";
import { BACKEND_BASE_URL } from "@/lib/server-env";
import type { ApiResponse, User, UserRole } from "@/types/api";

export interface DecodedTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  exp?: number;
}

export function decodeAccessToken(token?: string | null): DecodedTokenPayload | null {
  if (!token) return null;
  try {
    const decoded = decodeJwt(token);
    const userId = typeof decoded.userId === "string" ? decoded.userId : null;
    const email = typeof decoded.email === "string" ? decoded.email : null;
    const role = decoded.role as UserRole | undefined;
    const exp = typeof decoded.exp === "number" ? decoded.exp : undefined;

    if (!userId || !email || !role) return null;
    if (exp && exp * 1000 < Date.now()) return null;
    return { userId, email, role, exp };
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<{
  token: string;
  userId: string;
  email: string;
  role: UserRole;
  name: string | null;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAMES.ACCESS_TOKEN)?.value;
  const decoded = decodeAccessToken(token);
  if (!token || !decoded) return null;

  return {
    token,
    userId: decoded.userId,
    email: decoded.email,
    role: decoded.role,
    name: cookieStore.get(COOKIE_NAMES.USER_NAME)?.value ?? null,
  };
}

async function refreshServerAccessToken(refreshToken: string): Promise<string | null> {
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

export async function fetchServerProfile(): Promise<User | null> {
  const session = await getServerSession();
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(COOKIE_NAMES.REFRESH_TOKEN)?.value;
  let token = session?.token ?? null;

  if (!token && refreshToken) {
    token = await refreshServerAccessToken(refreshToken);
  }
  if (!token) return null;

  try {
    let res = await fetch(`${BACKEND_BASE_URL}/api/v1/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (res.status === 401 && refreshToken) {
      const nextToken = await refreshServerAccessToken(refreshToken);
      if (nextToken) {
        res = await fetch(`${BACKEND_BASE_URL}/api/v1/users/me`, {
          headers: {
            Authorization: `Bearer ${nextToken}`,
            Accept: "application/json",
          },
          cache: "no-store",
        });
      }
    }

    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<User>;
    return json.data ?? null;
  } catch {
    return null;
  }
}
