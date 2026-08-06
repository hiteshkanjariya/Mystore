import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/auth";
import { successResponse } from "@/lib/apiResponse";

export async function POST() {
  const cookie = clearAuthCookie("admin_token");
  const response = successResponse(null, "Logged out successfully");
  response.cookies.set(cookie);
  return response;
}
