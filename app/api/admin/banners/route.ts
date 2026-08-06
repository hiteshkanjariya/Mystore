import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Banner from "@/models/Banner";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError, notFoundError } from "@/lib/apiResponse";

const bannerSchema = z.object({
  image: z.string().min(1, "Image is required"),
  title: z.string().max(200).optional().default(""),
  subtitle: z.string().max(500).optional().default(""),
  link: z.string().optional().default(""),
  isActive: z.boolean().optional().default(true),
  displayOrder: z.number().optional().default(0),
});

export async function GET() {
  try {
    await dbConnect();
    // Public route — anyone can fetch active banners
    const banners = await Banner.find({ isActive: true })
      .sort({ displayOrder: 1 })
      .lean();
    return successResponse({ banners });
  } catch (error) {
    console.error("Get banners error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = bannerSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();
    const banner = await Banner.create(parsed.data);

    return successResponse(banner, "Banner created successfully", 201);
  } catch (error) {
    console.error("Create banner error:", error);
    return errorResponse("Internal server error", 500);
  }
}
