import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Conversation from "@/lib/models/Conversation";
import Message from "@/lib/models/Message";

export async function GET(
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

  // Verify user is participant (admin can access all)
  if (role !== "admin") {
    const conversation = await Conversation.findOne({
      _id: id,
      participants: userId,
    });
    if (!conversation) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");

  const messages = await Message.find({ conversationId: id })
    .sort({ createdAt: 1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return NextResponse.json({ messages });
}

export async function POST(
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

  // Verify user is participant
  const conversation = await Conversation.findOne(
    role === "admin" ? { _id: id } : { _id: id, participants: userId }
  );

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  const body = await req.json();
  const text = body.text?.trim();

  if (!text || text.length > 2000) {
    return NextResponse.json(
      { error: "Message must be 1-2000 characters" },
      { status: 400 }
    );
  }

  const message = await Message.create({
    conversationId: id,
    senderId: userId,
    senderRole: role === "admin" ? "admin" : "user",
    text,
    read: false,
  });

  // Update conversation
  const updateFields: Record<string, unknown> = {
    lastMessage: {
      text: text.slice(0, 100),
      senderId: userId,
      timestamp: new Date(),
    },
  };

  if (role === "admin") {
    updateFields.$inc = { unreadByUser: 1 };
    await Conversation.findByIdAndUpdate(id, {
      ...updateFields,
      $inc: { unreadByUser: 1 },
    });
  } else {
    await Conversation.findByIdAndUpdate(id, {
      ...updateFields,
      $inc: { unreadByAdmin: 1 },
    });
  }

  return NextResponse.json({ message }, { status: 201 });
}
