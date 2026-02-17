export interface SEOResult {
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
}

export interface NicheAnalysis {
  category: string;
  searchIntent: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  emotionalAngle: string;
  language: string;
  tone: string;
}

export interface KeywordExpansion {
  longTailKeywords: string[];
  questionKeywords: string[];
  highCTRVariations: string[];
  relatedQueries: string[];
}

export interface GenerationHistory {
  _id: string;
  userId: string;
  inputTitle: string;
  result: SEOResult;
  createdAt: string;
}

export interface UserCredits {
  total: number;
  used: number;
  remaining: number;
  plan: "free" | "starter" | "pro" | "agency";
  planName: string;
  renewsAt: string | null;
}

export interface PricingPlan {
  id: string;
  name: string;
  credits: number;
  price: number;
  currency: string;
  period: string;
  features: string[];
  popular?: boolean;
}

// ── Channel Profiles ─────────────────────────────────────────────────────────

export interface SocialMediaLinks {
  youtube?: string;
  appLink?: string;
  instagram: string[];
  facebook: string[];
  telegram: string[];
}

export interface ChannelProfile {
  _id: string;
  userId: string;
  profileName: string;
  niche: string;
  description: string;
  keywords: string[];
  socialLinks: SocialMediaLinks;
  createdAt: string;
  updatedAt: string;
}

export type GenerationLanguage = "english" | "hindi" | "hinglish";

// ── External Data ────────────────────────────────────────────────────────────

export interface YouTubeTrendingVideo {
  videoId: string;
  title: string;
  tags: string[];
  channelTitle: string;
  viewCount: number;
}

export interface GoogleTrendData {
  keyword: string;
  interest: number;
  relatedQueries: string[];
  risingQueries: string[];
}

// ── Admin ────────────────────────────────────────────────────────────────────

export interface AdminStats {
  totalUsers: number;
  totalRevenue: number;
  totalGenerations: number;
  planBreakdown: { plan: string; count: number }[];
  recentPayments: {
    _id: string;
    userName: string;
    plan: string;
    amount: number;
    status: string;
    createdAt: string;
  }[];
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  plan: string;
  credits: { total: number; used: number };
  provider: string;
  createdAt: string;
}

// ── Chat ─────────────────────────────────────────────────────────────────────

export interface ChatConversation {
  _id: string;
  participants: { _id: string; name: string; email: string }[];
  lastMessage: {
    text: string;
    senderId: string;
    timestamp: string;
  } | null;
  unreadByAdmin: number;
  unreadByUser: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  senderRole: "user" | "admin";
  text: string;
  read: boolean;
  createdAt: string;
}

// ── Pipeline ─────────────────────────────────────────────────────────────────

export interface PipelineContext {
  title: string;
  language: GenerationLanguage;
  channelProfile?: ChannelProfile;
  youtubeTrends?: YouTubeTrendingVideo[];
  googleTrends?: GoogleTrendData[];
}
