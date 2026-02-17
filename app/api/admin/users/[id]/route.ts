import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Generation from "@/lib/models/Generation";
import Payment from "@/lib/models/Payment";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  await connectDB();
  const { id } = await params;

  const [user, generations, payments] = await Promise.all([
    User.findById(id)
      .select("-password -resetOtp -resetOtpExpires")
      .lean(),
    Generation.find({ userId: id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    Payment.find({ userId: id })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ user, generations, payments });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  await connectDB();
  const { id } = await params;
  const body = await req.json();

  const updateFields: Record<string, unknown> = {};

  if (body.name) updateFields.name = body.name;
  if (body.plan) updateFields.plan = body.plan;
  if (body.role) updateFields.role = body.role;

  if (body.credits !== undefined) {
    updateFields["credits.total"] = body.credits.total;
    updateFields["credits.used"] = body.credits.used;
  }

  const user = await User.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { new: true }
  )
    .select("-password -resetOtp -resetOtpExpires")
    .lean();

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ user });
}
