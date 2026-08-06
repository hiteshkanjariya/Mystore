import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Customer from "@/models/Customer";
import { signToken, setAuthCookie } from "@/lib/auth";
import { successResponse, errorResponse, validationError } from "@/lib/apiResponse";

const completeProfileSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(2, "Name must be at least 2 characters").max(100, "Name too long"),
  phone: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = completeProfileSchema.safeParse(body);

    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    const { email, name, phone } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    await dbConnect();

    // Check if customer already exists
    const existing = await Customer.findOne({ email: normalizedEmail });
    if (existing) {
      return errorResponse("Account already exists", 400);
    }

    // Create customer
    const customer = await Customer.create({
      name,
      email: normalizedEmail,
      phone: phone || "",
    });

    // Issue JWT
    const token = signToken({
      id: customer._id.toString(),
      email: customer.email,
      role: "customer",
    });

    const cookie = setAuthCookie("customer_token", token);
    const response = successResponse(
      {
        customer: {
          id: customer._id.toString(),
          name: customer.name,
          email: customer.email,
        },
      },
      "Profile completed successfully"
    );
    response.cookies.set(cookie);
    return response;
  } catch (error) {
    console.error("Complete profile error:", error);
    return errorResponse("Internal server error", 500);
  }
}
