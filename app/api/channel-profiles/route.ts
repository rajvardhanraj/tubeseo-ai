import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import ChannelProfile from "@/lib/models/ChannelProfile";
import { channelProfileSchema } from "@/lib/validations/channel-profile";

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

    const profiles = await ChannelProfile.find({ userId: user._id })
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json({ profiles });
  } catch (error) {
    console.error("Channel profiles fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch channel profiles" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validated = channelProfileSchema.parse(body);

    await connectDB();
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Limit to 10 profiles per user
    const count = await ChannelProfile.countDocuments({ userId: user._id });
    if (count >= 10) {
      return NextResponse.json(
        { error: "Maximum 10 channel profiles allowed" },
        { status: 400 }
      );
    }

    const profile = await ChannelProfile.create({
      userId: user._id,
      ...validated,
    });

    return NextResponse.json({ profile }, { status: 201 });
  } catch (error: unknown) {
    console.error("Channel profile create error:", error);

    if (error instanceof Error && error.message.includes("duplicate key")) {
      return NextResponse.json(
        { error: "A profile with this name already exists" },
        { status: 409 }
      );
    }

    if (error instanceof Error && "issues" in error) {
      return NextResponse.json(
        { error: "Validation failed. Please check your inputs." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create channel profile" },
      { status: 500 }
    );
  }
}
