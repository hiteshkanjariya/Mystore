import { NextRequest } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/db";
import Admin from "@/models/Admin";
import { signToken, setAuthCookie } from "@/lib/auth";
import { successResponse, errorResponse, validationError } from "@/lib/apiResponse";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const { email, password } = parsed.data;

    await dbConnect();

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return errorResponse("Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isPasswordValid) {
      return errorResponse("Invalid email or password", 401);
    }

    const token = signToken({
      id: admin._id.toString(),
      email: admin.email,
      role: "admin",
    });

    const cookie = setAuthCookie("admin_token", token);

    const response = successResponse(
      {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
      "Login successful"
    );

    response.cookies.set(cookie);
    return response;
  } catch (error) {
    console.error("Admin login error:", error);
    return errorResponse("Internal server error", 500);
  }
}
