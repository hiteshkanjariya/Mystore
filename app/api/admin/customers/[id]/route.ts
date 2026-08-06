import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Customer from "@/models/Customer";
import Order from "@/models/Order";
import { getAdminSession } from "@/lib/auth";
import { successResponse, errorResponse, unauthorizedError, notFoundError } from "@/lib/apiResponse";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const { id } = await params;

    const customer = await Customer.findById(id).lean();
    if (!customer) return notFoundError("Customer not found");

    const orders = await Order.find({ customer: id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return successResponse({ customer, orders });
  } catch (error) {
    console.error("Admin get customer error:", error);
    return errorResponse("Internal server error", 500);
  }
}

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

    const customer = await Customer.findByIdAndUpdate(
      id,
      { $set: { isActive: body.isActive } },
      { new: true }
    );
    if (!customer) return notFoundError("Customer not found");

    return successResponse({ customer }, `Customer ${customer.isActive ? "activated" : "deactivated"}`);
  } catch (error) {
    console.error("Update customer error:", error);
    return errorResponse("Internal server error", 500);
  }
}
