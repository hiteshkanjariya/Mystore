import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Address from "@/models/Address";
import { getCustomerSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError, notFoundError } from "@/lib/apiResponse";

const addressSchema = z.object({
  fullName: z.string().min(1, "Full name is required").max(100),
  phone: z.string().min(1, "Phone is required"),
  addressLine1: z.string().min(1, "Address is required").max(200),
  addressLine2: z.string().max(200).optional().default(""),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  pincode: z.string().min(1, "Pincode is required"),
  isDefault: z.boolean().optional().default(false),
});

export async function GET() {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    const addresses = await Address.find({ customer: session.id })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();

    return successResponse({ addresses });
  } catch (error) {
    console.error("Get addresses error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    // If marking as default, unset other defaults
    if (parsed.data.isDefault) {
      await Address.updateMany(
        { customer: session.id },
        { $set: { isDefault: false } }
      );
    }

    // If first address, make it default
    const count = await Address.countDocuments({ customer: session.id });
    if (count === 0) {
      parsed.data.isDefault = true;
    }

    const address = await Address.create({
      ...parsed.data,
      customer: session.id,
    });

    return successResponse({ address }, "Address added successfully", 201);
  } catch (error) {
    console.error("Create address error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const { id, ...updateData } = body;

    if (!id) return errorResponse("Address ID is required", 400);

    const parsed = addressSchema.partial().safeParse(updateData);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    if (parsed.data.isDefault) {
      await Address.updateMany(
        { customer: session.id },
        { $set: { isDefault: false } }
      );
    }

    const address = await Address.findOneAndUpdate(
      { _id: id, customer: session.id },
      { $set: parsed.data },
      { new: true }
    );
    if (!address) return notFoundError("Address not found");

    return successResponse({ address }, "Address updated successfully");
  } catch (error) {
    console.error("Update address error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return errorResponse("Address ID required", 400);

    await dbConnect();
    const address = await Address.findOneAndDelete({ _id: id, customer: session.id });
    if (!address) return notFoundError("Address not found");

    return successResponse(null, "Address deleted successfully");
  } catch (error) {
    console.error("Delete address error:", error);
    return errorResponse("Internal server error", 500);
  }
}
