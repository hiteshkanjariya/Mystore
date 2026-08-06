import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError, notFoundError } from "@/lib/apiResponse";

const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  image: z.string().optional(),
  parentCategory: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();
    const { id } = await params;

    const category = await Category.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    );
    if (!category) return notFoundError("Category not found");

    return successResponse({ category }, "Category updated successfully");
  } catch (error) {
    console.error("Update category error:", error);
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

    const category = await Category.findByIdAndDelete(id);
    if (!category) return notFoundError("Category not found");

    return successResponse(null, "Category deleted successfully");
  } catch (error) {
    console.error("Delete category error:", error);
    return errorResponse("Internal server error", 500);
  }
}
