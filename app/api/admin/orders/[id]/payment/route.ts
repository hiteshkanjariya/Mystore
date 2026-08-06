import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedError, notFoundError } from "@/lib/apiResponse";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const { id } = await params;

    const order = await Order.findById(id);
    if (!order) return notFoundError("Order not found");

    order.paymentStatus = "paid";
    order.statusHistory.push({
      status: order.orderStatus,
      timestamp: new Date(),
      note: "COD payment marked as received by admin",
    });
    await order.save();

    return successResponse({ order }, "Payment marked as received");
  } catch (error) {
    console.error("Mark payment error:", error);
    return errorResponse("Internal server error", 500);
  }
}
