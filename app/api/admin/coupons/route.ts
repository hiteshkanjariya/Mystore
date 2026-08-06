import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Coupon from "@/models/Coupon";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError, notFoundError } from "@/lib/apiResponse";

const couponSchema = z.object({
  code: z.string().min(1, "Code is required").max(50),
  discountType: z.enum(["flat", "percentage"]),
  discountValue: z.number().min(0),
  minOrderValue: z.number().min(0).optional().default(0),
  maxDiscount: z.number().min(0).optional(),
  expiryDate: z.string().min(1, "Expiry date is required"),
  usageLimit: z.number().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return successResponse({ coupons });
  } catch (error) {
    console.error("Admin get coupons error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = couponSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    const coupon = await Coupon.create({
      ...parsed.data,
      code: parsed.data.code.toUpperCase(),
      expiryDate: new Date(parsed.data.expiryDate),
    });

    return successResponse(coupon, "Coupon created successfully", 201);
  } catch (error: any) {
    if (error?.code === 11000) {
      return errorResponse("Coupon code already exists", 400);
    }
    console.error("Create coupon error:", error);
    return errorResponse("Internal server error", 500);
  }
}
