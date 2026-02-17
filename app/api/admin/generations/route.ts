import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import Generation from "@/lib/models/Generation";
import User from "@/lib/models/User";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  await connectDB();

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const userId = searchParams.get("userId") || "";

  const query: Record<string, unknown> = {};
  if (userId) query.userId = userId;

  const [generations, total] = await Promise.all([
    Generation.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Generation.countDocuments(query),
  ]);

  // Attach user names
  const userIds = [...new Set(generations.map((g) => g.userId.toString()))];
  const users = await User.find({ _id: { $in: userIds } })
    .select("name email")
    .lean();
  const userMap = new Map(
    users.map((u) => [u._id.toString(), { name: u.name, email: u.email }])
  );

  const enriched = generations.map((g) => ({
    ...g,
    _id: g._id.toString(),
    userId: g.userId.toString(),
    user: userMap.get(g.userId.toString()) || { name: "Unknown", email: "" },
  }));

  return NextResponse.json({
    generations: enriched,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
