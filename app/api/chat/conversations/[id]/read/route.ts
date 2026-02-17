import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Conversation from "@/lib/models/Conversation";
import Message from "@/lib/models/Message";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const { id } = await params;
  const userId = (session.user as { id: string }).id;
  const role = (session.user as { role?: string }).role || "user";

  // Mark all messages from the other party as read
  const senderRole = role === "admin" ? "user" : "admin";
  await Message.updateMany(
    { conversationId: id, senderRole, read: false },
    { $set: { read: true } }
  );

  // Reset unread counter
  if (role === "admin") {
    await Conversation.findByIdAndUpdate(id, { $set: { unreadByAdmin: 0 } });
  } else {
    await Conversation.findByIdAndUpdate(id, { $set: { unreadByUser: 0 } });
  }

  return NextResponse.json({ success: true });
}
