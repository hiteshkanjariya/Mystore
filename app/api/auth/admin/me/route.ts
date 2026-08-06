import dbConnect from "@/lib/db";
import Admin from "@/models/Admin";
import { getAdminSession } from "@/lib/auth";
import { successResponse, unauthorizedError, errorResponse } from "@/lib/apiResponse";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return unauthorizedError();
    }

    await dbConnect();

    const admin = await Admin.findById(session.id).select("-passwordHash");
    if (!admin) {
      return unauthorizedError("Admin not found");
    }

    return successResponse({
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
    });
  } catch (error) {
    console.error("Admin me error:", error);
    return errorResponse("Internal server error", 500);
  }
}
