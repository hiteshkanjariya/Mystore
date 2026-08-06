import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Cart from "@/models/Cart";
import { getCustomerSession } from "@/lib/auth";
import { successResponse, errorResponse, validationError, unauthorizedError } from "@/lib/apiResponse";

const addToCartSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z.number().min(1, "Quantity must be at least 1").default(1),
  variant: z.object({
    size: z.string().optional(),
    color: z.string().optional(),
  }).optional(),
});

const updateCartSchema = z.object({
  itemId: z.string().min(1, "Item ID is required"),
  quantity: z.number().min(0, "Quantity must be 0 or more"),
});

export async function GET() {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    await dbConnect();

    let cart = await Cart.findOne({ customer: session.id })
      .populate("items.product", "name price discountPrice images stock slug isActive")
      .lean();

    if (!cart) {
      cart = { _id: null, customer: session.id, items: [], createdAt: new Date(), updatedAt: new Date() } as any;
    }

    return successResponse({ cart });
  } catch (error) {
    console.error("Get cart error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = addToCartSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    let cart = await Cart.findOne({ customer: session.id });
    if (!cart) {
      cart = new Cart({ customer: session.id, items: [] });
    }

    // Check if product already in cart
    const existingItemIndex = cart.items.findIndex(
      (item: any) => item.product.toString() === parsed.data.productId
    );

    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += parsed.data.quantity;
    } else {
      cart.items.push({
        product: parsed.data.productId as any,
        quantity: parsed.data.quantity,
        variant: parsed.data.variant || {},
      });
    }

    await cart.save();

    const populatedCart = await Cart.findById(cart._id)
      .populate("items.product", "name price discountPrice images stock slug isActive")
      .lean();

    return successResponse({ cart: populatedCart }, "Item added to cart");
  } catch (error) {
    console.error("Add to cart error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = updateCartSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    const cart = await Cart.findOne({ customer: session.id });
    if (!cart) return errorResponse("Cart not found", 404);

    if (parsed.data.quantity === 0) {
      cart.items = cart.items.filter(
        (item: any) => item._id.toString() !== parsed.data.itemId
      );
    } else {
      const item = cart.items.find(
        (item: any) => item._id.toString() === parsed.data.itemId
      );
      if (item) {
        item.quantity = parsed.data.quantity;
      }
    }

    await cart.save();

    const populatedCart = await Cart.findById(cart._id)
      .populate("items.product", "name price discountPrice images stock slug isActive")
      .lean();

    return successResponse({ cart: populatedCart }, "Cart updated");
  } catch (error) {
    console.error("Update cart error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function DELETE() {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    await dbConnect();
    await Cart.findOneAndUpdate(
      { customer: session.id },
      { $set: { items: [] } }
    );

    return successResponse(null, "Cart cleared");
  } catch (error) {
    console.error("Clear cart error:", error);
    return errorResponse("Internal server error", 500);
  }
}
