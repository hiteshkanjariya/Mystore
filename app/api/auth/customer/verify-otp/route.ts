import { NextRequest } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/db";
import Customer from "@/models/Customer";
import OtpToken from "@/models/OtpToken";
import { signToken, setAuthCookie } from "@/lib/auth";
import { resetRateLimit } from "@/lib/rate-limit";
import { successResponse, errorResponse, validationError } from "@/lib/apiResponse";

const verifyOtpSchema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().min(4, "OTP is required").max(8, "Invalid OTP"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifyOtpSchema.safeParse(body);

    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const { email, otp } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    await dbConnect();

    // Find the OTP token
    const otpToken = await OtpToken.findOne({ email: normalizedEmail });
    if (!otpToken) {
      return errorResponse("OTP expired or not found. Please request a new one.", 400);
    }

    // Check expiry
    if (otpToken.expiresAt < new Date()) {
      await OtpToken.deleteOne({ _id: otpToken._id });
      return errorResponse("OTP has expired. Please request a new one.", 400);
    }

    // Check max attempts
    if (otpToken.attempts >= otpToken.maxAttempts) {
      await OtpToken.deleteOne({ _id: otpToken._id });
      return errorResponse("Too many failed attempts. Please request a new OTP.", 400);
    }

    // Verify OTP
    const isValid = await bcrypt.compare(otp, otpToken.otpHash);
    if (!isValid) {
      otpToken.attempts += 1;
      await otpToken.save();
      const remaining = otpToken.maxAttempts - otpToken.attempts;
      return errorResponse(
        `Invalid OTP. ${remaining} attempt${remaining !== 1 ? "s" : ""} remaining.`,
        400
      );
    }

    // OTP is valid — clean up
    await OtpToken.deleteOne({ _id: otpToken._id });
    resetRateLimit(`otp:${normalizedEmail}`);

    // Check if customer exists
    const existingCustomer = await Customer.findOne({ email: normalizedEmail });

    if (existingCustomer) {
      // Existing customer — issue token
      const token = signToken({
        id: existingCustomer._id.toString(),
        email: existingCustomer.email,
        role: "customer",
      });

      const cookie = setAuthCookie("customer_token", token);
      const response = successResponse(
        {
          needsProfile: false,
          customer: {
            id: existingCustomer._id.toString(),
            name: existingCustomer.name,
            email: existingCustomer.email,
          },
        },
        "Login successful"
      );
      response.cookies.set(cookie);
      return response;
    } else {
      // New customer — needs profile completion
      // Store a temporary verification token to allow profile completion
      return successResponse(
        {
          needsProfile: true,
          email: normalizedEmail,
        },
        "OTP verified. Please complete your profile."
      );
    }
  } catch (error) {
    console.error("Verify OTP error:", error);
    return errorResponse("Internal server error", 500);
  }
}
