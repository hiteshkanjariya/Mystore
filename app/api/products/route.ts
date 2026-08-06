import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import { successResponse, errorResponse } from "@/lib/apiResponse";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 12));
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const minPrice = Number(searchParams.get("minPrice")) || 0;
    const maxPrice = Number(searchParams.get("maxPrice")) || 0;
    const rating = Number(searchParams.get("rating")) || 0;
    const sort = searchParams.get("sort") || "newest";
    const featured = searchParams.get("featured");

    // Build filter
    const filter: Record<string, unknown> = { isActive: true };

    if (search) {
      filter.$text = { $search: search };
    }

    if (category) {
      filter.category = category;
    }

    if (minPrice > 0) {
      filter.price = { ...((filter.price as Record<string, unknown>) || {}), $gte: minPrice };
    }

    if (maxPrice > 0) {
      filter.price = { ...((filter.price as Record<string, unknown>) || {}), $lte: maxPrice };
    }

    if (rating > 0) {
      filter.ratingsAverage = { $gte: rating };
    }

    if (featured === "true") {
      filter.isFeatured = true;
    }

    // Build sort
    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sort) {
      case "price_asc":
        sortOption = { price: 1 };
        break;
      case "price_desc":
        sortOption = { price: -1 };
        break;
      case "popular":
        sortOption = { ratingsCount: -1 };
        break;
      case "rating":
        sortOption = { ratingsAverage: -1 };
        break;
      case "newest":
      default:
        sortOption = { createdAt: -1 };
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return successResponse({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get products error:", error);
    return errorResponse("Internal server error", 500);
  }
}
