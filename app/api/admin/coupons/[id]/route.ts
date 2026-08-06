import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Coupon from "@/models/Coupon";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError, notFoundError } from "@/lib/apiResponse";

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

    const coupon = await Coupon.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );
    if (!coupon) return notFoundError("Coupon not found");

    return successResponse({ coupon }, "Coupon updated");
  } catch (error) {
    console.error("Update coupon error:", error);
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

    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) return notFoundError("Coupon not found");

    return successResponse(null, "Coupon deleted");
  } catch (error) {
    console.error("Delete coupon error:", error);
    return errorResponse("Internal server error", 500);
  }
}
