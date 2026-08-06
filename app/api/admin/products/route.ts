import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import { getAdminSession } from "@/lib/auth";
import { generateSlug } from "@/lib/utils";
import { successResponse, errorResponse, validationError, unauthorizedError } from "@/lib/apiResponse";

const createProductSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  description: z.string().max(5000).optional().default(""),
  price: z.number().min(0, "Price must be positive"),
  discountPrice: z.number().min(0).optional(),
  sku: z.string().min(1, "SKU is required"),
  stock: z.number().min(0).default(0),
  category: z.string().min(1, "Category is required"),
  images: z.array(z.string()).optional().default([]),
  attributes: z.array(z.object({
    name: z.string(),
    values: z.array(z.string()),
  })).optional().default([]),
  variants: z.array(z.object({
    size: z.string().optional(),
    color: z.string().optional(),
    stock: z.number().min(0),
    priceOverride: z.number().min(0).optional(),
    sku: z.string().optional(),
  })).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    await dbConnect();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 20));
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const active = searchParams.get("active");

    const filter: Record<string, unknown> = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
      ];
    }
    if (category) filter.category = category;
    if (active === "true") filter.isActive = true;
    if (active === "false") filter.isActive = false;

    const skip = (page - 1) * limit;
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return successResponse({
      products,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Admin get products error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    const slug = generateSlug(parsed.data.name);

    // Check for duplicate slug
    const existingProduct = await Product.findOne({ slug });
    const finalSlug = existingProduct ? `${slug}-${Date.now().toString(36)}` : slug;

    const product = await Product.create({
      ...parsed.data,
      slug: finalSlug,
      sku: parsed.data.sku.toUpperCase(),
    });

    return successResponse(product, "Product created successfully", 201);
  } catch (error) {
    console.error("Create product error:", error);
    return errorResponse("Internal server error", 500);
  }
}
