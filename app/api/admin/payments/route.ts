import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import Payment from "@/lib/models/Payment";
import User from "@/lib/models/User";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  await connectDB();

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const status = searchParams.get("status") || "";
  const plan = searchParams.get("plan") || "";

  const query: Record<string, unknown> = {};
  if (status) query.status = status;
  if (plan) query.plan = plan;

  const [payments, total] = await Promise.all([
    Payment.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Payment.countDocuments(query),
  ]);

  // Attach user names
  const userIds = [...new Set(payments.map((p) => p.userId.toString()))];
  const users = await User.find({ _id: { $in: userIds } })
    .select("name email")
    .lean();
  const userMap = new Map(
    users.map((u) => [u._id.toString(), { name: u.name, email: u.email }])
  );

  const enriched = payments.map((p) => ({
    ...p,
    _id: p._id.toString(),
    userId: p.userId.toString(),
    user: userMap.get(p.userId.toString()) || { name: "Unknown", email: "" },
  }));

  return NextResponse.json({
    payments: enriched,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
