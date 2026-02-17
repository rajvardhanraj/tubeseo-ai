import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import ChannelProfile from "@/lib/models/ChannelProfile";
import { parseChannelProfileCSV } from "@/lib/utils/csv-parser";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (!file.name.endsWith(".csv")) {
      return NextResponse.json(
        { error: "Only CSV files are accepted" },
        { status: 400 }
      );
    }

    if (file.size > 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be under 1MB" },
        { status: 400 }
      );
    }

    const csvText = await file.text();
    const profileData = parseChannelProfileCSV(csvText);

    await connectDB();
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const count = await ChannelProfile.countDocuments({ userId: user._id });
    if (count >= 10) {
      return NextResponse.json(
        { error: "Maximum 10 channel profiles allowed" },
        { status: 400 }
      );
    }

    const profile = await ChannelProfile.create({
      userId: user._id,
      ...profileData,
    });

    return NextResponse.json({ profile }, { status: 201 });
  } catch (error: unknown) {
    console.error("CSV upload error:", error);

    if (error instanceof Error) {
      if (error.message.includes("CSV parsing") || error.message.includes("CSV file")) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      if (error.message.includes("duplicate key")) {
        return NextResponse.json(
          { error: "A profile with this name already exists" },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { error: "Failed to process CSV file" },
      { status: 500 }
    );
  }
}
