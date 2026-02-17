import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Payment from "@/lib/models/Payment";
import Generation from "@/lib/models/Generation";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  await connectDB();

  const [totalUsers, totalGenerations, revenueAgg, planBreakdown, recentPayments] =
    await Promise.all([
      User.countDocuments(),
      Generation.countDocuments(),
      Payment.aggregate([
        { $match: { status: "paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      User.aggregate([
        { $group: { _id: "$plan", count: { $sum: 1 } } },
        { $project: { plan: "$_id", count: 1, _id: 0 } },
      ]),
      Payment.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
        .then(async (payments) => {
          const userIds = payments.map((p) => p.userId);
          const users = await User.find({ _id: { $in: userIds } })
            .select("name")
            .lean();
          const userMap = new Map(users.map((u) => [u._id.toString(), u.name]));
          return payments.map((p) => ({
            _id: p._id.toString(),
            userName: userMap.get(p.userId.toString()) || "Unknown",
            plan: p.plan,
            amount: p.amount,
            status: p.status,
            createdAt: p.createdAt.toISOString(),
          }));
        }),
    ]);

  const totalRevenue = revenueAgg[0]?.total || 0;

  return NextResponse.json({
    totalUsers,
    totalRevenue: totalRevenue / 100, // paise to rupees
    totalGenerations,
    planBreakdown,
    recentPayments,
  });
}
