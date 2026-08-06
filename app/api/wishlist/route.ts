import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Wishlist from "@/models/Wishlist";
import { getCustomerSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError } from "@/lib/apiResponse";

const wishlistSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
});

export async function GET() {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    await dbConnect();

    let wishlist = await Wishlist.findOne({ customer: session.id })
      .populate("products", "name price discountPrice images slug stock isActive")
      .lean();

    if (!wishlist) {
      wishlist = { _id: null, customer: session.id, products: [] } as any;
    }

    return successResponse({ wishlist });
  } catch (error) {
    console.error("Get wishlist error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = wishlistSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    let wishlist = await Wishlist.findOne({ customer: session.id });
    if (!wishlist) {
      wishlist = new Wishlist({ customer: session.id, products: [] });
    }

    const productExists = wishlist.products.some(
      (p: any) => p.toString() === parsed.data.productId
    );

    if (!productExists) {
      wishlist.products.push(parsed.data.productId as any);
      await wishlist.save();
    }

    return successResponse(null, "Added to wishlist");
  } catch (error) {
    console.error("Add to wishlist error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    if (!productId) return errorResponse("Product ID required", 400);

    await dbConnect();

    await Wishlist.findOneAndUpdate(
      { customer: session.id },
      { $pull: { products: productId } }
    );

    return successResponse(null, "Removed from wishlist");
  } catch (error) {
    console.error("Remove from wishlist error:", error);
    return errorResponse("Internal server error", 500);
  }
}
