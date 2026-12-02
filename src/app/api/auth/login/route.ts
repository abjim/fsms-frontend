import { NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/lib/server-env";
import {
  extractRefreshTokenFromHeaders,
  setAuthCookies,
} from "@/lib/cookies";
import type { ApiErrorResponse, ApiResponse, AuthSessionUser } from "@/types/api";

interface BackendLoginData {
  accessToken: string;
  user: AuthSessionUser;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email: string; password: string };

    const backendRes = await fetch(`${BACKEND_BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const payload = (await backendRes.json()) as
      | ApiResponse<BackendLoginData>
      | ApiErrorResponse;

    if (!backendRes.ok || !payload.success) {
      return NextResponse.json(payload, { status: backendRes.status || 400 });
    }

    const refreshToken = extractRefreshTokenFromHeaders(backendRes.headers);
    const response = NextResponse.json(
      {
        success: true,
        statusCode: 200,
        message: payload.message,
        data: { user: payload.data.user },
      },
      { status: 200 },
    );

    setAuthCookies(response, {
      accessToken: payload.data.accessToken,
      refreshToken,
      role: payload.data.user.role,
      name: payload.data.user.name,
    });

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        statusCode: 502,
        message: "Unable to reach authentication service. Please try again.",
        errors: [],
      },
      { status: 502 },
    );
  }
}
