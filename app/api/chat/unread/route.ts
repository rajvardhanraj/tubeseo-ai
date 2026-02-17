import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Conversation from "@/lib/models/Conversation";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const userId = (session.user as { id: string }).id;
  const role = (session.user as { role?: string }).role || "user";

  let totalUnread = 0;

  if (role === "admin") {
    const result = await Conversation.aggregate([
      { $group: { _id: null, total: { $sum: "$unreadByAdmin" } } },
    ]);
    totalUnread = result[0]?.total || 0;
  } else {
    const result = await Conversation.aggregate([
      { $match: { participants: userId } },
      { $group: { _id: null, total: { $sum: "$unreadByUser" } } },
    ]);
    totalUnread = result[0]?.total || 0;
  }

  return NextResponse.json({ unread: totalUnread });
}
