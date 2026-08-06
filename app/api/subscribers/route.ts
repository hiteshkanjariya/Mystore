import { NextRequest } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import Subscriber from "@/models/Subscriber";
import { successResponse, errorResponse, validationError } from "@/lib/apiResponse";

const subscribeSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return validationError(parsed.error.flatten().fieldErrors as Record<string, string[]>);
    }

    await dbConnect();

    await Subscriber.findOneAndUpdate(
      { email: parsed.data.email.toLowerCase() },
      { email: parsed.data.email.toLowerCase(), isActive: true },
      { upsert: true }
    );

    return successResponse(null, "Subscribed successfully!");
  } catch (error) {
    console.error("Subscribe error:", error);
    return errorResponse("Internal server error", 500);
  }
}
