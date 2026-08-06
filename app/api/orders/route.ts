import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Cart from "@/models/Cart";
import Coupon from "@/models/Coupon";
import Settings from "@/models/Settings";
import { getCustomerSession } from "@/lib/auth";
import { generateOrderNumber } from "@/lib/utils";
import { successResponse, errorResponse, validationError, unauthorizedError } from "@/lib/apiResponse";

const placeOrderSchema = z.object({
  shippingAddress: z.object({
    fullName: z.string().min(1, "Full name is required"),
    phone: z.string().min(1, "Phone is required"),
    addressLine1: z.string().min(1, "Address is required"),
    addressLine2: z.string().optional().default(""),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    pincode: z.string().min(1, "Pincode is required"),
  }),
  couponCode: z.string().optional().default(""),
});

export async function GET(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    await dbConnect();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Number(searchParams.get("limit")) || 10);
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find({ customer: session.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments({ customer: session.id }),
    ]);

    return successResponse({
      orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Get orders error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCustomerSession();
    if (!session) return unauthorizedError();

    const body = await req.json();
    const parsed = placeOrderSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    // Get cart
    const cart = await Cart.findOne({ customer: session.id }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      return errorResponse("Your cart is empty", 400);
    }

    // Build order items and calculate subtotal
    let subtotal = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return errorResponse(`Product "${product?.name || 'Unknown'}" is no longer available`, 400);
      }
      if (product.stock < item.quantity) {
        return errorResponse(`Insufficient stock for "${product.name}"`, 400);
      }

      const price = product.discountPrice || product.price;
      subtotal += price * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        price,
        quantity: item.quantity,
        image: product.images[0] || "",
        variant: item.variant || {},
      });
    }

    // Get settings for shipping
    const settings = await Settings.findOne() || { shippingFeeFlat: 50, freeShippingThreshold: 500 };
    const shippingFee = subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFeeFlat;

    // Apply coupon
    let discount = 0;
    if (parsed.data.couponCode) {
      const coupon = await Coupon.findOne({
        code: parsed.data.couponCode.toUpperCase(),
        isActive: true,
        expiryDate: { $gte: new Date() },
      });

      if (coupon && subtotal >= coupon.minOrderValue) {
        if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
          return errorResponse("Coupon usage limit reached", 400);
        }

        if (coupon.discountType === "percentage") {
          discount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
        } else {
          discount = coupon.discountValue;
        }

        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const total = subtotal - discount + shippingFee;

    // Create order
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: session.id,
      items: orderItems,
      shippingAddress: parsed.data.shippingAddress,
      subtotal,
      discount,
      shippingFee,
      total,
      couponCode: parsed.data.couponCode || "",
      paymentMethod: "COD",
      paymentStatus: "pending",
      orderStatus: "placed",
      statusHistory: [
        { status: "placed", timestamp: new Date(), note: "Order placed successfully" },
      ],
    });

    // Deduct stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear cart
    await Cart.findOneAndUpdate(
      { customer: session.id },
      { $set: { items: [] } }
    );

    return successResponse(
      { order: { orderNumber: order.orderNumber, total: order.total, _id: order._id } },
      "Order placed successfully",
      201
    );
  } catch (error) {
    console.error("Place order error:", error);
    return errorResponse("Internal server error", 500);
  }
}
