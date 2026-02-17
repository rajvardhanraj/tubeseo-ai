import OpenAI from "openai";
import type {
  SEOResult,
  NicheAnalysis,
  KeywordExpansion,
  PipelineContext,
  GenerationLanguage,
  ChannelProfile,
  YouTubeTrendingVideo,
  GoogleTrendData,
} from "@/types";
import { fetchTrendingVideos } from "./youtube-data";
import { fetchTrendData } from "./google-trends";

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey || apiKey === "your-openai-api-key") {
  console.error("OPENAI_API_KEY is missing or still set to the placeholder value in .env.local");
}

const openai = new OpenAI({ apiKey });

// ── Language Helper ──────────────────────────────────────────────────────────
function getLanguageInstruction(language: GenerationLanguage): string {
  switch (language) {
    case "hindi":
      return "Write entirely in Hindi (Devanagari script).";
    case "hinglish":
      return "Write in Hinglish — a natural mix of Hindi and English as commonly spoken in India. Use Roman script.";
    default:
      return "Write in English.";
  }
}

// ── STEP 1: Intent & Niche Detection ──────────────────────────────────────────
async function analyzeNiche(
  title: string,
  language: GenerationLanguage,
  profile?: ChannelProfile
): Promise<NicheAnalysis> {
  let profileContext = "";
  if (profile) {
    profileContext = `\n\nChannel context:
- Channel niche: ${profile.niche}
- Channel description: ${profile.description}
- Channel keywords: ${profile.keywords.join(", ")}`;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are an expert YouTube SEO analyst. Analyze the video title and return JSON with:
{
  "category": "Education | News | Tech | Gaming | Entertainment | Finance | Health | Lifestyle | Sports | Government | Other",
  "searchIntent": "Informational | Breaking News | Tutorial | Review | How-To | Comparison | Update | Announcement",
  "primaryKeyword": "the main keyword phrase people would search",
  "secondaryKeywords": ["list of 5-8 secondary keyword phrases"],
  "emotionalAngle": "urgency | excitement | curiosity | fear | trust | authority",
  "language": "${language}",
  "tone": "formal | casual | news-like | educational | hype"
}${profileContext}`,
      },
      { role: "user", content: `Analyze this video title: "${title}"` },
    ],
  });

  return JSON.parse(response.choices[0].message.content || "{}");
}

// ── STEP 2: Keyword Expansion ─────────────────────────────────────────────────
async function expandKeywords(
  analysis: NicheAnalysis,
  youtubeTrends: YouTubeTrendingVideo[],
  googleTrends: GoogleTrendData[]
): Promise<KeywordExpansion> {
  let trendContext = "";

  if (youtubeTrends.length > 0) {
    const trendTags = youtubeTrends
      .flatMap((v) => v.tags)
      .slice(0, 30)
      .join(", ");
    trendContext += `\n\nCurrently trending YouTube video tags in this niche: ${trendTags}`;
  }

  if (googleTrends.length > 0) {
    const related = googleTrends.flatMap((t) => t.relatedQueries).slice(0, 15).join(", ");
    const rising = googleTrends.flatMap((t) => t.risingQueries).slice(0, 10).join(", ");
    trendContext += `\n\nGoogle Trends related queries: ${related}`;
    if (rising) trendContext += `\nRising queries: ${rising}`;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.4,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a YouTube keyword research expert. Given a niche analysis, expand into comprehensive keyword sets. Return JSON:
{
  "longTailKeywords": ["8-12 long-tail keyword phrases that people actually search on YouTube"],
  "questionKeywords": ["5-8 question-based keywords starting with how, what, when, why, which"],
  "highCTRVariations": ["5-8 high click-through-rate keyword variations with power words"],
  "relatedQueries": ["5-8 related search queries people also search for"]
}

Rules:
- Keywords must be realistic YouTube searches
- Include both English and regional language keywords if applicable
- Focus on search volume potential
- Include trending variations
- Mix broad and specific terms${trendContext}`,
      },
      {
        role: "user",
        content: `Niche Analysis:
Category: ${analysis.category}
Search Intent: ${analysis.searchIntent}
Primary Keyword: ${analysis.primaryKeyword}
Secondary Keywords: ${analysis.secondaryKeywords.join(", ")}
Language: ${analysis.language}`,
      },
    ],
  });

  return JSON.parse(response.choices[0].message.content || "{}");
}

// ── STEP 3: SEO Description Generator ─────────────────────────────────────────
async function generateDescription(
  title: string,
  analysis: NicheAnalysis,
  keywords: KeywordExpansion,
  language: GenerationLanguage,
  profile?: ChannelProfile
): Promise<string> {
  const langInstruction = getLanguageInstruction(language);

  let socialLinksSection = "7. Add relevant social media / channel links section with placeholders";
  let channelContext = "";

  if (profile) {
    const links: string[] = [];
    if (profile.socialLinks.youtube) links.push(`YouTube: ${profile.socialLinks.youtube}`);
    if (profile.socialLinks.appLink) links.push(`App: ${profile.socialLinks.appLink}`);
    if (profile.socialLinks.instagram.length > 0)
      links.push(`Instagram: ${profile.socialLinks.instagram.join(", ")}`);
    if (profile.socialLinks.facebook.length > 0)
      links.push(`Facebook: ${profile.socialLinks.facebook.join(", ")}`);
    if (profile.socialLinks.telegram.length > 0)
      links.push(`Telegram: ${profile.socialLinks.telegram.join(", ")}`);

    if (links.length > 0) {
      socialLinksSection = `7. Include these EXACT social media links in the description (do NOT use placeholders, use these real links):\n${links.join("\n")}`;
    }

    channelContext = `\nChannel About: ${profile.description}`;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.6,
    messages: [
      {
        role: "system",
        content: `You are a YouTube SEO description writing expert. Write descriptions that RANK According to the title and related title.

${langInstruction}

STRICT RULES:
1. First 2 lines MUST contain the primary keyword naturally — these show in search results
2. Total length: 2500-3500 characters (sweet spot for YouTube SEO)
3. Naturally weave in long-tail keywords — NO keyword stuffing
4. Include a clear Call-to-Action (Subscribe, Like, Comment)
5. Add a "Timestamps" section placeholder (00:00 format)
6. Add a "Related Videos" section placeholder
${socialLinksSection}
8. If news/government content, add a disclaimer
9. Use line breaks for readability
10. Match the tone to the content type
11. End with 3-4 related search terms as natural text`,
      },
      {
        role: "user",
        content: `Write an SEO-optimized YouTube description for:

TITLE: ${title}
CATEGORY: ${analysis.category}
INTENT: ${analysis.searchIntent}
TONE: ${analysis.tone}
PRIMARY KEYWORD: ${analysis.primaryKeyword}
LONG-TAIL KEYWORDS: ${keywords.longTailKeywords.join(", ")}
QUESTION KEYWORDS: ${keywords.questionKeywords.join(", ")}
EMOTIONAL ANGLE: ${analysis.emotionalAngle}${channelContext}`,
      },
    ],
  });

  return response.choices[0].message.content || "";
}

// ── STEP 4: Ranked Tags Generator ─────────────────────────────────────────────
async function generateRankedTags(
  title: string,
  analysis: NicheAnalysis,
  keywords: KeywordExpansion,
  youtubeTrends: YouTubeTrendingVideo[]
): Promise<string[]> {
  let competitorContext = "";
  if (youtubeTrends.length > 0) {
    const competitorTags = youtubeTrends
      .flatMap((v) => v.tags)
      .filter(Boolean)
      .slice(0, 40)
      .join(", ");
    if (competitorTags) {
      competitorContext = `\n\nTags from top-performing videos in this niche (use as reference): ${competitorTags}`;
    }
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a YouTube tag optimization expert. Generate and RANK tags by search potential.

Return JSON:
{
  "tags": ["tag1", "tag2", ..., "tag30"]
}

RULES:
- Generate exactly 30 tags
- Order from HIGHEST search potential to lowest
- First 5 tags are most critical — must be exact-match search queries
- Mix of: exact match, broad match, related topics, trending terms
- Include both short tags (1-2 words) and long tags (3-5 words)
- Total character count of all tags combined should be under 500 characters (YouTube limit)
- No duplicate concepts
- Include the primary keyword as tag #1${competitorContext}`,
      },
      {
        role: "user",
        content: `Generate ranked tags for:
TITLE: ${title}
PRIMARY: ${analysis.primaryKeyword}
SECONDARY: ${analysis.secondaryKeywords.join(", ")}
LONG-TAIL: ${keywords.longTailKeywords.join(", ")}
CATEGORY: ${analysis.category}`,
      },
    ],
  });

  const parsed = JSON.parse(response.choices[0].message.content || "{}");
  return parsed.tags || [];
}

// ── STEP 5: Hashtag Generator ─────────────────────────────────────────────────
async function generateHashtags(
  analysis: NicheAnalysis,
  keywords: KeywordExpansion,
  language: GenerationLanguage
): Promise<string[]> {
  const langNote =
    language === "hindi"
      ? "Include Hindi hashtags where appropriate."
      : language === "hinglish"
      ? "Include a mix of English and Hindi hashtags."
      : "";

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a YouTube hashtag optimization expert.

Return JSON:
{
  "hashtags": ["#hashtag1", "#hashtag2", ..., "#hashtag15"]
}

RULES:
- Exactly 15 hashtags
- First 3 are MOST IMPORTANT (YouTube shows first 3 above title)
- No spaces in hashtags, use camelCase for multi-word
- Mix: 5 broad/trending + 5 niche-specific + 5 topic-specific
- Must be relevant — irrelevant hashtags hurt ranking
- Shorts-compatible (short, punchy)
${langNote}`,
      },
      {
        role: "user",
        content: `Generate hashtags for:
CATEGORY: ${analysis.category}
PRIMARY: ${analysis.primaryKeyword}
KEYWORDS: ${keywords.highCTRVariations.join(", ")}
LANGUAGE: ${analysis.language}`,
      },
    ],
  });

  const parsed = JSON.parse(response.choices[0].message.content || "{}");
  return parsed.hashtags || [];
}

// ── STEP 6: Alternative SEO Titles ────────────────────────────────────────────
async function generateAlternativeTitles(
  title: string,
  analysis: NicheAnalysis,
  keywords: KeywordExpansion,
  language: GenerationLanguage
): Promise<string[]> {
  const langInstruction = getLanguageInstruction(language);

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a YouTube title optimization expert focused on maximizing CTR.

${langInstruction}

Return JSON:
{
  "titles": ["title1", "title2", "title3", "title4", "title5"]
}

Generate 5 alternative titles. Each should have a different STYLE:
1. Keyword-first (SEO optimized — keyword at the beginning)
2. Curiosity gap (creates curiosity, makes viewer want to click)
3. Emotional hook (uses power words, urgency, excitement)
4. News-style (factual, authoritative, breaking-news feel)
5. Question-based (asks a question the viewer wants answered)

RULES:
- Max 70 characters each (YouTube truncates after ~60-70)
- Primary keyword MUST appear in at least 3 titles
- Use numbers, brackets [], pipes | for visual appeal
- Include emojis sparingly (max 1-2 per title)`,
      },
      {
        role: "user",
        content: `Generate 5 alternative titles for:
ORIGINAL: ${title}
PRIMARY KEYWORD: ${analysis.primaryKeyword}
HIGH CTR KEYWORDS: ${keywords.highCTRVariations.join(", ")}
EMOTIONAL ANGLE: ${analysis.emotionalAngle}
CATEGORY: ${analysis.category}`,
      },
    ],
  });

  const parsed = JSON.parse(response.choices[0].message.content || "{}");
  return parsed.titles || [];
}

// ── SEO Score Calculator ──────────────────────────────────────────────────────
function calculateSEOScore(
  description: string,
  analysis: NicheAnalysis,
  tags: string[],
  hashtags: string[],
  googleTrends: GoogleTrendData[]
): { score: number; breakdown: SEOResult["scoreBreakdown"] } {
  const desc = description.toLowerCase();
  const primaryKw = analysis.primaryKeyword.toLowerCase();

  // Keyword Placement (25 points)
  const firstTwoLines = desc.split("\n").slice(0, 2).join(" ");
  let keywordPlacement = 0;
  if (firstTwoLines.includes(primaryKw)) keywordPlacement += 15;
  if (desc.includes(primaryKw)) keywordPlacement += 10;

  // Keyword Density (20 points)
  const wordCount = desc.split(/\s+/).length;
  const kwCount = (desc.match(new RegExp(primaryKw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length;
  const density = (kwCount * primaryKw.split(/\s+/).length) / wordCount;
  let keywordDensity = 0;
  if (density >= 0.01 && density <= 0.03) keywordDensity = 20;
  else if (density > 0 && density < 0.01) keywordDensity = 10;
  else if (density > 0.03) keywordDensity = 8; // over-optimized

  // Readability (20 points)
  const sentences = desc.split(/[.!?\n]+/).filter(Boolean);
  const avgSentenceLength = wordCount / Math.max(sentences.length, 1);
  let readability = 0;
  if (avgSentenceLength >= 10 && avgSentenceLength <= 25) readability = 20;
  else if (avgSentenceLength < 10) readability = 14;
  else readability = 10;

  // Structure Quality (20 points)
  let structureQuality = 0;
  if (desc.length >= 500) structureQuality += 5;
  if (desc.length >= 1000) structureQuality += 5;
  if (desc.includes("subscribe") || desc.includes("like")) structureQuality += 4;
  if (desc.includes("00:00") || desc.includes("timestamp")) structureQuality += 3;
  if (desc.includes("http") || desc.includes("link")) structureQuality += 3;

  // Tag Relevance (15 points) — enhanced with trend data
  let tagRelevance = 0;
  if (tags.length >= 20) tagRelevance += 5;
  if (tags.some((t) => t.toLowerCase().includes(primaryKw))) tagRelevance += 5;
  if (hashtags.length >= 10) tagRelevance += 3;

  // Bonus: if Google Trends confirms keyword is trending
  if (googleTrends.length > 0) {
    const hasRisingMatch = googleTrends.some((t) =>
      t.risingQueries.some((q) => q.toLowerCase().includes(primaryKw))
    );
    if (hasRisingMatch) tagRelevance += 2;
  } else {
    if (hashtags.length >= 10) tagRelevance += 2; // fallback points when no trends data
  }

  const score =
    keywordPlacement + keywordDensity + readability + structureQuality + tagRelevance;

  return {
    score: Math.min(score, 100),
    breakdown: {
      keywordPlacement,
      keywordDensity,
      readability,
      structureQuality,
      tagRelevance,
    },
  };
}

// ── MAIN PIPELINE ─────────────────────────────────────────────────────────────
export async function runSEOPipeline(context: PipelineContext): Promise<SEOResult> {
  const { title, language, channelProfile } = context;

  // Step 0: Fetch external data in parallel (non-blocking)
  const [ytResult, gtResult] = await Promise.allSettled([
    fetchTrendingVideos(title),
    fetchTrendData([title]),
  ]);

  const youtubeTrends = ytResult.status === "fulfilled" ? ytResult.value : [];
  const googleTrends = gtResult.status === "fulfilled" ? gtResult.value : [];

  // Step 1: Analyze niche
  const analysis = await analyzeNiche(title, language, channelProfile);

  // Step 2: Expand keywords
  const keywords = await expandKeywords(analysis, youtubeTrends, googleTrends);

  // Steps 3-6: Run in parallel for speed
  const [description, rankedTags, hashtags, alternativeTitles] =
    await Promise.all([
      generateDescription(title, analysis, keywords, language, channelProfile),
      generateRankedTags(title, analysis, keywords, youtubeTrends),
      generateHashtags(analysis, keywords, language),
      generateAlternativeTitles(title, analysis, keywords, language),
    ]);

  // Calculate SEO score
  const { score, breakdown } = calculateSEOScore(
    description,
    analysis,
    rankedTags,
    hashtags,
    googleTrends
  );

  return {
    description,
    primaryKeyword: analysis.primaryKeyword,
    secondaryKeywords: analysis.secondaryKeywords,
    rankedTags,
    hashtags,
    alternativeTitles,
    seoScore: score,
    scoreBreakdown: breakdown,
    metadata: {
      category: analysis.category,
      searchIntent: analysis.searchIntent,
      emotionalAngle: analysis.emotionalAngle,
      characterCount: description.length,
    },
  };
}
