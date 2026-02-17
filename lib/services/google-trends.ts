import type { GoogleTrendData } from "@/types";

const SERPAPI_KEY = process.env.SERPAPI_KEY;

export async function fetchTrendData(
  keywords: string[]
): Promise<GoogleTrendData[]> {
  if (!SERPAPI_KEY || SERPAPI_KEY === "your-serpapi-key") {
    return [];
  }

  try {
    const query = keywords.slice(0, 5).join(",");

    const url = new URL("https://serpapi.com/search");
    url.searchParams.set("engine", "google_trends");
    url.searchParams.set("q", query);
    url.searchParams.set("data_type", "RELATED_QUERIES");
    url.searchParams.set("api_key", SERPAPI_KEY);

    const res = await fetch(url.toString(), { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return [];

    const data = await res.json();

    const results: GoogleTrendData[] = [];

    if (data.related_queries) {
      for (const keyword of Object.keys(data.related_queries)) {
        const queries = data.related_queries[keyword];
        results.push({
          keyword,
          interest: 50, // SerpAPI related queries don't include absolute interest
          relatedQueries: (queries?.top || [])
            .slice(0, 8)
            .map((q: { query: string }) => q.query),
          risingQueries: (queries?.rising || [])
            .slice(0, 8)
            .map((q: { query: string }) => q.query),
        });
      }
    }

    return results;
  } catch (error) {
    console.error("Google Trends (SerpAPI) error:", error);
    return [];
  }
}
