import mongoose, { Schema, Document, Model } from "mongoose";

export interface IGeneration extends Document {
  userId: mongoose.Types.ObjectId;
  inputTitle: string;
  channelProfileId?: mongoose.Types.ObjectId;
  language?: "english" | "hindi" | "hinglish";
  result: {
    description: string;
    primaryKeyword: string;
    secondaryKeywords: string[];
    rankedTags: string[];
    hashtags: string[];
    alternativeTitles: string[];
    seoScore: number;
    scoreBreakdown: {
      keywordPlacement: number;
      keywordDensity: number;
      readability: number;
      structureQuality: number;
      tagRelevance: number;
    };
    metadata: {
      category: string;
      searchIntent: string;
      emotionalAngle: string;
      characterCount: number;
    };
  };
  createdAt: Date;
}

const GenerationSchema = new Schema<IGeneration>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    inputTitle: { type: String, required: true },
    channelProfileId: { type: Schema.Types.ObjectId, ref: "ChannelProfile" },
    language: { type: String, enum: ["english", "hindi", "hinglish"] },
    result: {
      description: { type: String, required: true },
      primaryKeyword: { type: String, required: true },
      secondaryKeywords: [{ type: String }],
      rankedTags: [{ type: String }],
      hashtags: [{ type: String }],
      alternativeTitles: [{ type: String }],
      seoScore: { type: Number, required: true },
      scoreBreakdown: {
        keywordPlacement: { type: Number },
        keywordDensity: { type: Number },
        readability: { type: Number },
        structureQuality: { type: Number },
        tagRelevance: { type: Number },
      },
      metadata: {
        category: { type: String },
        searchIntent: { type: String },
        emotionalAngle: { type: String },
        characterCount: { type: Number },
      },
    },
  },
  { timestamps: true }
);

GenerationSchema.index({ userId: 1, createdAt: -1 });

const Generation: Model<IGeneration> =
  mongoose.models.Generation ||
  mongoose.model<IGeneration>("Generation", GenerationSchema);

export default Generation;
