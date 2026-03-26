const FINNHUB_BASE = "https://finnhub.io/api/v1";
const API_KEY = process.env.FINNHUB_API_KEY ?? "";

interface FinnhubNewsItem {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
}

interface CachedNews {
  data: FinnhubNewsItem[];
  fetchedAt: number;
}

let newsCache: CachedNews | null = null;
const NEWS_CACHE_TTL = 120_000;

async function fetchFinnhubNews(): Promise<FinnhubNewsItem[]> {
  if (newsCache && Date.now() - newsCache.fetchedAt < NEWS_CACHE_TTL) {
    return newsCache.data;
  }

  if (!API_KEY) return [];

  try {
    const url = `${FINNHUB_BASE}/news?category=general&token=${API_KEY}`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!resp.ok) return newsCache?.data ?? [];
    const data = (await resp.json()) as FinnhubNewsItem[];
    newsCache = { data: data.slice(0, 20), fetchedAt: Date.now() };
    return newsCache.data;
  } catch {
    return newsCache?.data ?? [];
  }
}

export interface LiveNewsItem {
  id: string;
  timestamp: string;
  headline: string;
  source: string;
  summary: string;
  url: string;
  category: string;
  relatedAsset: "gold" | "oil" | "both" | "general";
  image?: string;
}

function sanitizeUrl(url: string): string {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return url;
    return "";
  } catch {
    return "";
  }
}

function classifyAsset(headline: string, summary: string): "gold" | "oil" | "both" | "general" {
  const text = (headline + " " + summary).toLowerCase();
  const isGold = /gold|xau|precious metal|bullion|central bank.*buy|safe.?haven|yellow metal/i.test(text);
  const isOil = /oil|crude|wti|brent|opec|petroleum|energy|barrel|refiner/i.test(text);
  if (isGold && isOil) return "both";
  if (isGold) return "gold";
  if (isOil) return "oil";
  return "general";
}

export async function getLiveNews(): Promise<{ items: LiveNewsItem[]; total: number; source: "finnhub" | "fallback" }> {
  const raw = await fetchFinnhubNews();

  if (raw.length > 0) {
    const items: LiveNewsItem[] = raw.map(n => ({
      id: `fn-${n.id}`,
      timestamp: new Date(n.datetime * 1000).toISOString(),
      headline: n.headline,
      source: n.source,
      summary: n.summary,
      url: sanitizeUrl(n.url),
      category: n.category,
      relatedAsset: classifyAsset(n.headline, n.summary),
      image: n.image || undefined,
    }));
    return { items, total: items.length, source: "finnhub" };
  }

  return {
    items: [
      { id: "fb-1", timestamp: new Date(Date.now() - 900000).toISOString(), headline: "Fed Officials Signal Patience on Rate Cuts Amid Sticky Inflation", source: "Reuters", summary: "Multiple Fed governors emphasized data-dependency before cutting rates.", url: "", category: "central_bank", relatedAsset: "gold" },
      { id: "fb-2", timestamp: new Date(Date.now() - 2700000).toISOString(), headline: "Red Sea Shipping Disruptions Continue as Houthi Attacks Intensify", source: "Bloomberg", summary: "Major shipping lines rerouting around Cape of Good Hope affecting oil supply chains.", url: "", category: "geopolitical", relatedAsset: "oil" },
      { id: "fb-3", timestamp: new Date(Date.now() - 7200000).toISOString(), headline: "China Manufacturing PMI Contracts for Third Consecutive Month", source: "NBS", summary: "Official PMI at 49.1 vs 49.5 expected.", url: "", category: "macro", relatedAsset: "both" },
      { id: "fb-4", timestamp: new Date(Date.now() - 14400000).toISOString(), headline: "Central Banks Continue Gold Buying Spree in Q1", source: "World Gold Council", summary: "Global central bank gold purchases exceeded 5-year average by 28%.", url: "", category: "demand", relatedAsset: "gold" },
      { id: "fb-5", timestamp: new Date(Date.now() - 43200000).toISOString(), headline: "EIA Weekly Report: Crude Inventories Draw 2.1M Barrels", source: "EIA", summary: "Crude inventories fell vs expected 1.5M draw.", url: "", category: "supply", relatedAsset: "oil" },
    ],
    total: 5,
    source: "fallback",
  };
}
