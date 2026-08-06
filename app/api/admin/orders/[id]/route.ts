import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Order, { ORDER_STATUSES } from "@/models/Order";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError, notFoundError } from "@/lib/apiResponse";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const { id } = await params;

    const order = await Order.findById(id)
      .populate("customer", "name email phone")
      .lean();
    if (!order) return notFoundError("Order not found");

    return successResponse({ order });
  } catch (error) {
    console.error("Admin get order error:", error);
    return errorResponse("Internal server error", 500);
  }
}

const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES as unknown as [string, ...string[]]),
  note: z.string().optional().default(""),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = updateStatusSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();
    const { id } = await params;

    const order = await Order.findById(id);
    if (!order) return notFoundError("Order not found");

    order.orderStatus = parsed.data.status as any;
    order.statusHistory.push({
      status: parsed.data.status as any,
      timestamp: new Date(),
      note: parsed.data.note || `Status updated to ${parsed.data.status}`,
    });

    // If delivered and COD, mark payment as pending reminder
    if (parsed.data.status === "delivered" && order.paymentMethod === "COD") {
      // Payment stays pending until admin explicitly marks it
    }

    await order.save();

    return successResponse({ order }, "Order status updated");
  } catch (error) {
    console.error("Update order status error:", error);
    return errorResponse("Internal server error", 500);
  }
}
