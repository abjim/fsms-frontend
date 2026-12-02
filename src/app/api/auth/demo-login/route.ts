import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractRefreshTokenFromHeaders,
  setAuthCookies,
} from "@/lib/cookies";
import { BACKEND_BASE_URL, getServerDemoCredentials } from "@/lib/server-env";
import type { ApiErrorResponse, ApiResponse, AuthSessionUser } from "@/types/api";

const demoLoginSchema = z.object({
  role: z.enum(["ADMIN", "CUSTOMER", "TECHNICIAN"]),
});

interface BackendLoginData {
  accessToken: string;
  user: AuthSessionUser;
}

export async function POST(request: Request) {
  try {
    const raw = await request.json().catch(() => null);
    const parsed = demoLoginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          statusCode: 400,
          message: "Invalid demo role requested",
          errors: [],
        },
        { status: 400 },
      );
    }

    const credentials = getServerDemoCredentials(parsed.data.role);

    const backendRes = await fetch(`${BACKEND_BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(credentials),
    });

    const payload = (await backendRes.json()) as
      | ApiResponse<BackendLoginData>
      | ApiErrorResponse;

    if (!backendRes.ok || !payload.success) {
      return NextResponse.json(
        {
          success: false,
          statusCode: backendRes.status || 400,
          message: payload.message || "Demo sign-in failed",
          errors: [],
        },
        { status: backendRes.status || 400 },
      );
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
