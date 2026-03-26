export type NewsImpact = "high" | "medium" | "low" | "none";
export type NewsSentiment = "bullish" | "bearish" | "neutral" | "mixed";
export type NewsCategory = "macro" | "geopolitical" | "supply" | "demand" | "technical" | "regulatory" | "central_bank" | "earnings";

export interface NewsItem {
  id: string;
  timestamp: string;
  headline: string;
  source: string;
  sourceReliability: number;
  category: NewsCategory;
  relatedAsset: "gold" | "oil" | "both";
  sentiment: NewsSentiment;
  impact: NewsImpact;
  summary: string;
  verified: boolean;
  conflictsWithOtherSources: boolean;
  relevanceScore: number;
  priceImpactEstimate: string;
  mindsThatProcessed: string[];
}

export interface NewsFeed {
  timestamp: string;
  totalItems: number;
  highImpactCount: number;
  unverifiedCount: number;
  sentimentBalance: { bullish: number; bearish: number; neutral: number };
  items: NewsItem[];
  lastFetch: string;
}

const newsItems: NewsItem[] = [
  {
    id: "n1", timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    headline: "Fed Officials Signal Patience on Rate Cuts Amid Sticky Inflation",
    source: "Reuters", sourceReliability: 97,
    category: "central_bank", relatedAsset: "gold", sentiment: "bearish", impact: "high",
    summary: "Multiple Fed governors emphasized data-dependency and patience before cutting rates. Markets repricing rate cut expectations lower.",
    verified: true, conflictsWithOtherSources: false, relevanceScore: 92,
    priceImpactEstimate: "Gold -0.3% to -0.8% short-term if hawkish stance persists",
    mindsThatProcessed: ["News Intelligence", "Macro Structure", "Gold Specialist"],
  },
  {
    id: "n2", timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    headline: "Red Sea Shipping Disruptions Continue as Houthi Attacks Intensify",
    source: "Bloomberg", sourceReliability: 98,
    category: "geopolitical", relatedAsset: "oil", sentiment: "bullish", impact: "high",
    summary: "Major shipping lines rerouting around Cape of Good Hope. Supply chain delays affecting European refineries. Insurance costs up 300%.",
    verified: true, conflictsWithOtherSources: false, relevanceScore: 95,
    priceImpactEstimate: "Oil +$1.50 to +$3.00 if disruptions escalate further",
    mindsThatProcessed: ["News Intelligence", "Geopolitical Sentiment", "Oil Specialist"],
  },
  {
    id: "n3", timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    headline: "China Manufacturing PMI Contracts for Third Consecutive Month",
    source: "National Bureau of Statistics", sourceReliability: 95,
    category: "macro", relatedAsset: "both", sentiment: "mixed", impact: "medium",
    summary: "Official PMI at 49.1 vs 49.5 expected. New orders and export orders both contracting. Services PMI holds at 50.4.",
    verified: true, conflictsWithOtherSources: false, relevanceScore: 78,
    priceImpactEstimate: "Gold +0.2% (safe haven), Oil -0.5% (demand concern)",
    mindsThatProcessed: ["News Intelligence", "Macro Structure"],
  },
  {
    id: "n4", timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
    headline: "OPEC+ Sources: No Change in Production Targets Expected at Next Meeting",
    source: "Reuters (Sources)", sourceReliability: 82,
    category: "supply", relatedAsset: "oil", sentiment: "neutral", impact: "medium",
    summary: "Unnamed OPEC+ delegates indicate group will maintain current production targets. Compliance remains above 100%.",
    verified: false, conflictsWithOtherSources: true, relevanceScore: 70,
    priceImpactEstimate: "Oil neutral if confirmed, +$1 if surprise cut announced",
    mindsThatProcessed: ["News Intelligence", "Source Verification", "Oil Specialist"],
  },
  {
    id: "n5", timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
    headline: "Central Banks Continue Gold Buying Spree — Q1 Purchases Above Trend",
    source: "World Gold Council", sourceReliability: 99,
    category: "demand", relatedAsset: "gold", sentiment: "bullish", impact: "medium",
    summary: "Global central bank gold purchases in Q1 exceeded 5-year average by 28%. China, India, and Poland leading buyers.",
    verified: true, conflictsWithOtherSources: false, relevanceScore: 88,
    priceImpactEstimate: "Structural support for gold prices. Long-term bullish floor.",
    mindsThatProcessed: ["News Intelligence", "Gold Specialist", "Macro Structure"],
  },
  {
    id: "n6", timestamp: new Date(Date.now() - 12 * 3600000).toISOString(),
    headline: "EIA Weekly Petroleum Status Report: Crude Inventories Draw 2.1M Barrels",
    source: "US Energy Information Administration", sourceReliability: 100,
    category: "supply", relatedAsset: "oil", sentiment: "bullish", impact: "low",
    summary: "Crude inventories fell 2.1M barrels vs expected 1.5M draw. Gasoline inventories built 0.8M barrels. Refinery utilization at 88.2%.",
    verified: true, conflictsWithOtherSources: false, relevanceScore: 82,
    priceImpactEstimate: "Oil +$0.30 to +$0.60, partially priced in",
    mindsThatProcessed: ["News Intelligence", "Oil Specialist"],
  },
];

export function getNewsFeed(): NewsFeed {
  const highImpact = newsItems.filter(n => n.impact === "high").length;
  const unverified = newsItems.filter(n => !n.verified).length;
  const bullish = newsItems.filter(n => n.sentiment === "bullish").length;
  const bearish = newsItems.filter(n => n.sentiment === "bearish").length;
  const neutral = newsItems.filter(n => n.sentiment === "neutral" || n.sentiment === "mixed").length;

  return {
    timestamp: new Date().toISOString(),
    totalItems: newsItems.length,
    highImpactCount: highImpact,
    unverifiedCount: unverified,
    sentimentBalance: { bullish, bearish, neutral },
    items: newsItems,
    lastFetch: new Date().toISOString(),
  };
}
