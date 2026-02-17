import type { YouTubeTrendingVideo } from "@/types";

const API_KEY = process.env.YOUTUBE_DATA_API_KEY;
const BASE_URL = "https://www.googleapis.com/youtube/v3";

export async function fetchTrendingVideos(
  query: string,
  maxResults = 10
): Promise<YouTubeTrendingVideo[]> {
  if (!API_KEY || API_KEY === "your-youtube-data-api-key") {
    return [];
  }

  try {
    // Step 1: Search for relevant videos
    const searchUrl = new URL(`${BASE_URL}/search`);
    searchUrl.searchParams.set("part", "snippet");
    searchUrl.searchParams.set("type", "video");
    searchUrl.searchParams.set("order", "viewCount");
    searchUrl.searchParams.set("q", query);
    searchUrl.searchParams.set("maxResults", String(maxResults));
    searchUrl.searchParams.set("publishedAfter", getDateDaysAgo(7));
    searchUrl.searchParams.set("key", API_KEY);

    const searchRes = await fetch(searchUrl.toString(), { signal: AbortSignal.timeout(10000) });
    if (!searchRes.ok) return [];

    const searchData = await searchRes.json();
    const videoIds = searchData.items
      ?.map((item: { id?: { videoId?: string } }) => item.id?.videoId)
      .filter(Boolean)
      .join(",");

    if (!videoIds) return [];

    // Step 2: Get video details (tags, stats)
    const detailsUrl = new URL(`${BASE_URL}/videos`);
    detailsUrl.searchParams.set("part", "snippet,statistics");
    detailsUrl.searchParams.set("id", videoIds);
    detailsUrl.searchParams.set("key", API_KEY);

    const detailsRes = await fetch(detailsUrl.toString(), { signal: AbortSignal.timeout(10000) });
    if (!detailsRes.ok) return [];

    const detailsData = await detailsRes.json();

    return (detailsData.items || []).map(
      (item: {
        id: string;
        snippet: { title: string; tags?: string[]; channelTitle: string };
        statistics: { viewCount?: string };
      }) => ({
        videoId: item.id,
        title: item.snippet.title,
        tags: item.snippet.tags || [],
        channelTitle: item.snippet.channelTitle,
        viewCount: parseInt(item.statistics.viewCount || "0", 10),
      })
    );
  } catch (error) {
    console.error("YouTube Data API error:", error);
    return [];
  }
}

function getDateDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}
