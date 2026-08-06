import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Review from "@/models/Review";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { getCustomerSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError } from "@/lib/apiResponse";

const reviewSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  rating: z.number().min(1).max(5),
  comment: z.string().min(5, "Comment must be at least 5 characters").max(1000),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    // Check if customer has a delivered order with this product
    const deliveredOrder = await Order.findOne({
      customer: session.id,
      orderStatus: "delivered",
      "items.product": parsed.data.productId,
    });

    if (!deliveredOrder) {
      return errorResponse("You can only review products from delivered orders", 400);
    }

    // Check if already reviewed
    const existing = await Review.findOne({
      product: parsed.data.productId,
      customer: session.id,
    });

    if (existing) {
      return errorResponse("You have already reviewed this product", 400);
    }

    const review = await Review.create({
      product: parsed.data.productId,
      customer: session.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      isApproved: false,
    });

    return successResponse({ review }, "Review submitted for moderation", 201);
  } catch (error) {
    console.error("Submit review error:", error);
    return errorResponse("Internal server error", 500);
  }
}
