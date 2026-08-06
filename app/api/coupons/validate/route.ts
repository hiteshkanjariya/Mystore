import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Coupon from "@/models/Coupon";
import { successResponse, errorResponse, validationError } from "@/lib/apiResponse";

const validateSchema = z.object({
  code: z.string().min(1, "Coupon code is required"),
  subtotal: z.number().min(0),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    const coupon = await Coupon.findOne({
      code: parsed.data.code.toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return errorResponse("Invalid coupon code", 400);
    }

    if (coupon.expiryDate < new Date()) {
      return errorResponse("Coupon has expired", 400);
    }

    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return errorResponse("Coupon usage limit reached", 400);
    }

    if (parsed.data.subtotal < coupon.minOrderValue) {
      return errorResponse(
        `Minimum order value of ₹${coupon.minOrderValue} required`,
        400
      );
    }

    let discount = 0;
    if (coupon.discountType === "percentage") {
      discount = (parsed.data.subtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    } else {
      discount = Math.min(coupon.discountValue, parsed.data.subtotal);
    }

    return successResponse({
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discount: Math.round(discount * 100) / 100,
    }, "Coupon applied successfully");
  } catch (error) {
    console.error("Validate coupon error:", error);
    return errorResponse("Internal server error", 500);
  }
}
