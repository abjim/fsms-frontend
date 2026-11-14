import { NextResponse } from "next/server";
import { clearAuthCookies } from "@/lib/cookies";

export async function POST() {
  const response = NextResponse.json(
    {
      success: true,
      statusCode: 200,
      message: "Signed out successfully",
      data: null,
    },
    { status: 200 },
  );
  clearAuthCookies(response);
  return response;
}
