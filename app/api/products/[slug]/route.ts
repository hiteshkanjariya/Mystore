import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { successResponse, errorResponse, notFoundError } from "@/lib/apiResponse";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;

    const product = await Product.findOne({ slug, isActive: true })
      .populate("category", "name slug")
      .lean();

    if (!product) {
      return notFoundError("Product not found");
    }

    // Get approved reviews
    const reviews = await Review.find({ product: product._id, isApproved: true })
      .populate("customer", "name")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    // Get related products (same category, excluding current)
    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true,
    })
      .limit(8)
      .lean();

    return successResponse({
      product,
      reviews,
      relatedProducts,
    });
  } catch (error) {
    console.error("Get product error:", error);
    return errorResponse("Internal server error", 500);
  }
}
