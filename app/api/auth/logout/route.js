import { NextResponse } from "next/server";
import {
  COOKIE_NAME,
  cookieOptions
} from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({
    message: "Logged out successfully."
  });

  response.cookies.set(COOKIE_NAME, "", {
    ...cookieOptions,
    maxAge: 0
  });

  return response;
}