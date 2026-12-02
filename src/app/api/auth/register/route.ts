import { NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/lib/server-env";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const backendRes = await fetch(`${BACKEND_BASE_URL}/api/v1/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await backendRes.json();
    return NextResponse.json(data, { status: backendRes.status });
  } catch {
    return NextResponse.json(
      {
        success: false,
        statusCode: 502,
        message: "Unable to reach registration service. Please try again.",
        errors: [],
      },
      { status: 502 },
    );
  }
}
