import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError, notFoundError } from "@/lib/apiResponse";

const updateProductSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional(),
  price: z.number().min(0).optional(),
  discountPrice: z.number().min(0).optional().nullable(),
  sku: z.string().optional(),
  stock: z.number().min(0).optional(),
  category: z.string().optional(),
  images: z.array(z.string()).optional(),
  attributes: z.array(z.object({
    name: z.string(),
    values: z.array(z.string()),
  })).optional(),
  variants: z.array(z.object({
    size: z.string().optional(),
    color: z.string().optional(),
    stock: z.number().min(0),
    priceOverride: z.number().min(0).optional(),
    sku: z.string().optional(),
  })).optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const { id } = await params;

    const product = await Product.findById(id)
      .populate("category", "name slug")
      .lean();

    if (!product) return notFoundError("Product not found");

    return successResponse({ product });
  } catch (error) {
    console.error("Get product error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();
    const { id } = await params;

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    );

    if (!product) return notFoundError("Product not found");

    return successResponse({ product }, "Product updated successfully");
  } catch (error) {
    console.error("Update product error:", error);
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

    const product = await Product.findByIdAndDelete(id);
    if (!product) return notFoundError("Product not found");

    return successResponse(null, "Product deleted successfully");
  } catch (error) {
    console.error("Delete product error:", error);
    return errorResponse("Internal server error", 500);
  }
}
