import { NextRequest } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/db";
import Customer from "@/models/Customer";
import OtpToken from "@/models/OtpToken";
import { sendOtpEmail } from "@/lib/mailer";
import { generateOtp } from "@/lib/utils";
import { checkRateLimit } from "@/lib/rate-limit";
import { successResponse, errorResponse, validationError } from "@/lib/apiResponse";

const sendOtpSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = sendOtpSchema.safeParse(body);

    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const { email } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    // Rate limit: 1 OTP per 60 seconds per email
    const rateCheck = checkRateLimit(`otp:${normalizedEmail}`, 1, 60 * 1000);
    if (!rateCheck.allowed) {
      return errorResponse(
        `Please wait ${rateCheck.resetIn} seconds before requesting a new OTP`,
        429
      );
    }

    await dbConnect();

    // Check if customer exists
    const existingCustomer = await Customer.findOne({ email: normalizedEmail });
    const purpose = existingCustomer ? "login" : "register";

    // Check if customer is deactivated
    if (existingCustomer && !existingCustomer.isActive) {
      return errorResponse("Your account has been deactivated. Please contact support.", 403);
    }

    // Generate OTP
    const otpLength = Number(process.env.OTP_LENGTH) || 6;
    const otp = generateOtp(otpLength);
    const otpHash = await bcrypt.hash(otp, 10);

    // Delete any existing OTP tokens for this email
    await OtpToken.deleteMany({ email: normalizedEmail });

    // Create new OTP token
    const expiryMinutes = Number(process.env.OTP_EXPIRY_MINUTES) || 5;
    await OtpToken.create({
      email: normalizedEmail,
      otpHash,
      expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000),
      purpose,
    });

    // Send OTP via email
    try {
      await sendOtpEmail(normalizedEmail, otp);
    } catch (emailError) {
      console.error("Failed to send OTP email:", emailError);
      // In development, log the OTP for testing
      if (process.env.NODE_ENV === "development") {
        console.log(`📧 DEV OTP for ${normalizedEmail}: ${otp}`);
      }
    }

    return successResponse(
      {
        email: normalizedEmail,
        purpose,
        expiresIn: expiryMinutes * 60, // seconds
      },
      purpose === "login"
        ? "OTP sent to your email"
        : "OTP sent. Complete your profile after verification."
    );
  } catch (error) {
    console.error("Send OTP error:", error);
    return errorResponse("Internal server error", 500);
  }
}
