import mongoose, { Schema, Document, Model } from "mongoose";

export interface IChannelProfile extends Document {
  userId: mongoose.Types.ObjectId;
  profileName: string;
  niche: string;
  description: string;
  keywords: string[];
  socialLinks: {
    youtube?: string;
    appLink?: string;
    instagram: string[];
    facebook: string[];
    telegram: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const ChannelProfileSchema = new Schema<IChannelProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    profileName: { type: String, required: true, trim: true, maxlength: 100 },
    niche: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    keywords: [{ type: String, trim: true }],
    socialLinks: {
      youtube: { type: String, trim: true },
      appLink: { type: String, trim: true },
      instagram: {
        type: [String],
        validate: [
          (val: string[]) => val.length <= 5,
          "Maximum 5 Instagram links allowed",
        ],
      },
      facebook: {
        type: [String],
        validate: [
          (val: string[]) => val.length <= 5,
          "Maximum 5 Facebook page links allowed",
        ],
      },
      telegram: {
        type: [String],
        validate: [
          (val: string[]) => val.length <= 5,
          "Maximum 5 Telegram links allowed",
        ],
      },
    },
  },
  { timestamps: true }
);

ChannelProfileSchema.index({ userId: 1 });
ChannelProfileSchema.index({ userId: 1, profileName: 1 }, { unique: true });

const ChannelProfile: Model<IChannelProfile> =
  mongoose.models.ChannelProfile ||
  mongoose.model<IChannelProfile>("ChannelProfile", ChannelProfileSchema);

export default ChannelProfile;
