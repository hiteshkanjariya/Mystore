import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import { getAdminSession } from "@/lib/auth";
import { generateSlug } from "@/lib/utils";
import { successResponse, errorResponse, validationError, unauthorizedError, notFoundError } from "@/lib/apiResponse";

const categorySchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional().default(""),
  image: z.string().optional().default(""),
  parentCategory: z.string().nullable().optional().default(null),
  isActive: z.boolean().optional().default(true),
});

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const categories = await Category.find()
      .populate("parentCategory", "name slug")
      .sort({ name: 1 })
      .lean();

    return successResponse({ categories });
  } catch (error) {
    console.error("Admin get categories error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    const slug = generateSlug(parsed.data.name);
    const existing = await Category.findOne({ slug });
    const finalSlug = existing ? `${slug}-${Date.now().toString(36)}` : slug;

    const category = await Category.create({
      ...parsed.data,
      slug: finalSlug,
    });

    return successResponse(category, "Category created successfully", 201);
  } catch (error) {
    console.error("Create category error:", error);
    return errorResponse("Internal server error", 500);
  }
}
