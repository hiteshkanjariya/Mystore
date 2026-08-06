import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { getCustomerSession } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedError, notFoundError } from "@/lib/apiResponse";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const { id } = await params;

    const order = await Order.findOne({ _id: id, customer: session.id }).lean();
    if (!order) return notFoundError("Order not found");

    return successResponse({ order });
  } catch (error) {
    console.error("Get order error:", error);
    return errorResponse("Internal server error", 500);
  }
}
