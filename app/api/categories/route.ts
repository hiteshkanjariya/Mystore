import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import { successResponse, errorResponse } from "@/lib/apiResponse";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get("active") !== "false";

    const filter: Record<string, unknown> = {};
    if (activeOnly) filter.isActive = true;

    const categories = await Category.find(filter)
      .populate("parentCategory", "name slug")
      .sort({ name: 1 })
      .lean();

    return successResponse({ categories });
  } catch (error) {
    console.error("Get categories error:", error);
    return errorResponse("Internal server error", 500);
  }
}
