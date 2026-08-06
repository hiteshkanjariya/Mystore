import dbConnect from "@/lib/db";
import Customer from "@/models/Customer";
import { getCustomerSession } from "@/lib/auth";
import { successResponse, unauthorizedError, errorResponse } from "@/lib/apiResponse";

export async function GET() {
  try {
    const session = await getCustomerSession();
    if (!session) {
      return unauthorizedError();
    }

    await dbConnect();

    const customer = await Customer.findById(session.id);
    if (!customer) {
      return unauthorizedError("Customer not found");
    }

    return successResponse({
      id: customer._id.toString(),
      name: customer.name,
      email: customer.email,
      phone: customer.phone || "",
    });
  } catch (error) {
    console.error("Customer me error:", error);
    return errorResponse("Internal server error", 500);
  }
}
