import { clearAuthCookie } from "@/lib/auth";
import { successResponse } from "@/lib/apiResponse";

export async function POST() {
  const cookie = clearAuthCookie("customer_token");
  const response = successResponse(null, "Logged out successfully");
  response.cookies.set(cookie);
  return response;
}
