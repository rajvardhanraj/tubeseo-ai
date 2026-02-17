import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findOne({ email: session.user.email });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const planNames: Record<string, string> = {
      free: "Free",
      starter: "Starter",
      pro: "Pro",
      agency: "Agency",
    };

    return NextResponse.json({
      total: user.credits.total,
      used: user.credits.used,
      remaining: user.credits.total - user.credits.used,
      plan: user.plan,
      planName: planNames[user.plan],
      renewsAt: user.planExpiresAt?.toISOString() || null,
    });
  } catch (error) {
    console.error("Credits error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
