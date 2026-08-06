import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { getCustomerSession } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedError, notFoundError } from "@/lib/apiResponse";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const { id } = await params;

    const order = await Order.findOne({ _id: id, customer: session.id });
    if (!order) return notFoundError("Order not found");

    // Only allow cancellation if status is "placed" or "confirmed"
    if (!["placed", "confirmed"].includes(order.orderStatus)) {
      return errorResponse("Order cannot be cancelled at this stage", 400);
    }

    order.orderStatus = "cancelled";
    order.statusHistory.push({
      status: "cancelled",
      timestamp: new Date(),
      note: "Cancelled by customer",
    });
    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }

    return successResponse({ order }, "Order cancelled successfully");
  } catch (error) {
    console.error("Cancel order error:", error);
    return errorResponse("Internal server error", 500);
  }
}
