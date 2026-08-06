import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Settings from "@/models/Settings";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedError } from "@/lib/apiResponse";

export async function GET() {
  try {
    await dbConnect();
    let settings = await Settings.findOne().lean();
    if (!settings) {
      const created = await Settings.create({});
      settings = created.toObject() as any;
    }
    return successResponse({ settings });
  } catch (error) {
    console.error("Get settings error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    await dbConnect();

    const settings = await Settings.findOneAndUpdate(
      {},
      { $set: body },
      { new: true, upsert: true }
    ).lean();

    return successResponse({ settings }, "Settings updated successfully");
  } catch (error) {
    console.error("Update settings error:", error);
    return errorResponse("Internal server error", 500);
  }
}
