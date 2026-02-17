import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Payment from "@/lib/models/Payment";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

const PLANS: Record<string, { amount: number; credits: number }> = {
  starter: { amount: 4900, credits: 100 }, // ₹49 in paise
  pro: { amount: 9900, credits: 400 },
  agency: { amount: 49900, credits: 10000 },
};

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { plan } = await req.json();

    if (!plan || !PLANS[plan]) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const order = await razorpay.orders.create({
      amount: PLANS[plan].amount,
      currency: "INR",
      receipt: `ts_${Date.now()}`,
      notes: {
        userId: user._id.toString(),
        plan,
      },
    });

    await Payment.create({
      userId: user._id,
      razorpayOrderId: order.id,
      plan,
      amount: PLANS[plan].amount,
      currency: "INR",
      status: "created",
    });

    return NextResponse.json({
      orderId: order.id,
      amount: PLANS[plan].amount,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error: unknown) {
    console.error("Razorpay order error:", error);

    let message = "Failed to create payment order";

    if (error instanceof Error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("authentication") || msg.includes("unauthorized") || msg.includes("invalid key")) {
        message = "Payment gateway configuration error. Please contact support.";
      } else if (msg.includes("bad request")) {
        message = "Invalid payment request. Please try again.";
      }
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
