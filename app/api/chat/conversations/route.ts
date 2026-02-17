import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Conversation from "@/lib/models/Conversation";
import User from "@/lib/models/User";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const userId = (session.user as { id: string }).id;
  const role = (session.user as { role?: string }).role || "user";

  let conversations;

  if (role === "admin") {
    // Admin sees all conversations
    conversations = await Conversation.find()
      .populate("participants", "name email")
      .sort({ updatedAt: -1 })
      .lean();
  } else {
    // User sees only their conversations
    conversations = await Conversation.find({ participants: userId })
      .populate("participants", "name email")
      .sort({ updatedAt: -1 })
      .lean();
  }

  return NextResponse.json({ conversations });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const userId = (session.user as { id: string }).id;
  const role = (session.user as { role?: string }).role || "user";
  const body = await req.json();

  // Find admin user for the conversation
  const adminUser = await User.findOne({ role: "admin" }).lean();
  if (!adminUser) {
    return NextResponse.json({ error: "No admin available" }, { status: 500 });
  }

  const targetUserId = role === "admin" ? body.userId : userId;
  if (!targetUserId) {
    return NextResponse.json({ error: "User ID required" }, { status: 400 });
  }

  // Check if conversation already exists between admin and user
  const existing = await Conversation.findOne({
    participants: { $all: [adminUser._id, targetUserId] },
  });

  if (existing) {
    return NextResponse.json({ conversation: existing });
  }

  const conversation = await Conversation.create({
    participants: [adminUser._id, targetUserId],
    lastMessage: null,
    unreadByAdmin: 0,
    unreadByUser: 0,
  });

  return NextResponse.json({ conversation }, { status: 201 });
}
