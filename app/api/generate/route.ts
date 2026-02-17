import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";
import Generation from "@/lib/models/Generation";
import ChannelProfile from "@/lib/models/ChannelProfile";
import { runSEOPipeline } from "@/lib/services/ai-pipeline";
import { generateRequestSchema } from "@/lib/validations/channel-profile";
import type { PipelineContext } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, language, channelProfileId } = generateRequestSchema.parse(body);

    await connectDB();

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check credits
    const remaining = user.credits.total - user.credits.used;
    if (remaining <= 0) {
      return NextResponse.json(
        {
          error: "No credits remaining. Please upgrade your plan.",
          creditsRemaining: 0,
        },
        { status: 403 }
      );
    }

    // Load channel profile if provided
    let channelProfile = undefined;
    if (channelProfileId) {
      const profile = await ChannelProfile.findOne({
        _id: channelProfileId,
        userId: user._id,
      }).lean();
      if (!profile) {
        return NextResponse.json({ error: "Channel profile not found" }, { status: 404 });
      }
      channelProfile = {
        _id: profile._id.toString(),
        userId: profile.userId.toString(),
        profileName: profile.profileName,
        niche: profile.niche,
        description: profile.description,
        keywords: profile.keywords,
        socialLinks: {
          youtube: profile.socialLinks?.youtube,
          appLink: profile.socialLinks?.appLink,
          instagram: profile.socialLinks?.instagram || [],
          facebook: profile.socialLinks?.facebook || [],
          telegram: profile.socialLinks?.telegram || [],
        },
        createdAt: profile.createdAt.toISOString(),
        updatedAt: profile.updatedAt.toISOString(),
      };
    }

    // Build pipeline context
    const context: PipelineContext = {
      title: title.trim(),
      language,
      channelProfile,
    };

    // Run the AI pipeline
    const result = await runSEOPipeline(context);

    // Deduct credit
    user.credits.used += 1;
    await user.save();

    // Save generation
    const generation = await Generation.create({
      userId: user._id,
      inputTitle: title.trim(),
      channelProfileId: channelProfileId || undefined,
      language,
      result,
    });

    return NextResponse.json({
      success: true,
      generationId: generation._id,
      result,
      creditsRemaining: user.credits.total - user.credits.used,
    });
  } catch (error: unknown) {
    console.error("Generation error:", error);

    let message = "Failed to generate SEO content. Please try again.";
    let status = 500;

    if (error instanceof Error) {
      const msg = error.message.toLowerCase();

      if (msg.includes("api key") || msg.includes("authentication") || msg.includes("unauthorized") || msg.includes("invalid_api_key")) {
        message = "OpenAI API key is missing or invalid. Please check your configuration.";
        status = 503;
      } else if (msg.includes("rate limit") || msg.includes("429")) {
        message = "AI service is temporarily busy. Please try again in a moment.";
        status = 429;
      } else if (msg.includes("quota") || msg.includes("insufficient_quota") || msg.includes("billing")) {
        message = "OpenAI API quota exceeded. Please check your billing settings.";
        status = 503;
      } else if (msg.includes("timeout") || msg.includes("econnreset") || msg.includes("econnrefused")) {
        message = "Connection to AI service timed out. Please try again.";
        status = 504;
      } else if (msg.includes("mongo") || msg.includes("econnrefused")) {
        message = "Database connection failed. Please try again later.";
        status = 503;
      }
    }

    return NextResponse.json({ error: message }, { status });
  }
}
