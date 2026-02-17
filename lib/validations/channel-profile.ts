import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine((val) => val === "" || /^https?:\/\/.+/.test(val), {
    message: "Must be a valid URL starting with http:// or https://",
  })
  .optional()
  .default("");

export const socialLinksSchema = z.object({
  youtube: optionalUrl,
  appLink: optionalUrl,
  instagram: z.array(z.string().trim()).max(5, "Maximum 5 Instagram links").default([]),
  facebook: z.array(z.string().trim()).max(5, "Maximum 5 Facebook links").default([]),
  telegram: z.array(z.string().trim()).max(5, "Maximum 5 Telegram links").default([]),
});

export const channelProfileSchema = z.object({
  profileName: z.string().min(1, "Profile name is required").max(100).trim(),
  niche: z.string().min(1, "Niche is required").max(100).trim(),
  description: z.string().min(1, "Description is required").max(2000).trim(),
  keywords: z.array(z.string().trim()).max(50).default([]),
  socialLinks: socialLinksSchema,
});

export const generateRequestSchema = z.object({
  title: z.string().min(5).max(200).trim(),
  language: z.enum(["english", "hindi", "hinglish"]).default("english"),
  channelProfileId: z.string().optional(),
});

export type ChannelProfileInput = z.infer<typeof channelProfileSchema>;
export type GenerateRequestInput = z.infer<typeof generateRequestSchema>;
