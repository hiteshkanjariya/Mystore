import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Banner from "@/models/Banner";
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

    const banner = await Banner.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true }
    );
    if (!banner) return notFoundError("Banner not found");

    return successResponse({ banner }, "Banner updated");
  } catch (error) {
    console.error("Update banner error:", error);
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

    const banner = await Banner.findByIdAndDelete(id);
    if (!banner) return notFoundError("Banner not found");

    return successResponse(null, "Banner deleted");
  } catch (error) {
    console.error("Delete banner error:", error);
    return errorResponse("Internal server error", 500);
  }
}
