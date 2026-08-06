import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Review from "@/models/Review";
import Product from "@/models/Product";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedError, notFoundError } from "@/lib/apiResponse";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    await dbConnect();
    const { id } = await params;

    const review = await Review.findByIdAndUpdate(
      id,
      { $set: { isApproved: body.isApproved } },
      { new: true }
    );
    if (!review) return notFoundError("Review not found");

    // Recalculate product ratings
    const stats = await Review.aggregate([
      { $match: { product: review.product, isApproved: true } },
      {
        $group: {
          _id: "$product",
          avgRating: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(review.product, {
        ratingsAverage: Math.round(stats[0].avgRating * 10) / 10,
        ratingsCount: stats[0].count,
      });
    } else {
      await Product.findByIdAndUpdate(review.product, {
        ratingsAverage: 0,
        ratingsCount: 0,
      });
    }

    return successResponse({ review }, `Review ${body.isApproved ? "approved" : "rejected"}`);
  } catch (error) {
    console.error("Update review error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const { id } = await params;

    const review = await Review.findByIdAndDelete(id);
    if (!review) return notFoundError("Review not found");

    // Recalculate product ratings
    const stats = await Review.aggregate([
      { $match: { product: review.product, isApproved: true } },
      { $group: { _id: "$product", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);

    if (stats.length > 0) {
      await Product.findByIdAndUpdate(review.product, {
        ratingsAverage: Math.round(stats[0].avgRating * 10) / 10,
        ratingsCount: stats[0].count,
      });
    } else {
      await Product.findByIdAndUpdate(review.product, { ratingsAverage: 0, ratingsCount: 0 });
    }

    return successResponse(null, "Review deleted");
  } catch (error) {
    console.error("Delete review error:", error);
    return errorResponse("Internal server error", 500);
  }
}
