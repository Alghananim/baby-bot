import { Router, type IRouter } from "express";
import { GetSourcesResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/sources", (_req, res) => {
  const data = GetSourcesResponse.parse({
    sources: [
      { id: "s1", name: "Bloomberg Terminal Feed", tier: "primary", trustScore: 97, freshness: "realtime", status: "active", relevance: "Core market data provider", lastUpdate: new Date(Date.now() - 30000), conflictWarnings: [], credibilityHistory: 98, category: "Market Data" },
      { id: "s2", name: "Reuters Commodities Wire", tier: "primary", trustScore: 95, freshness: "realtime", status: "active", relevance: "Primary news and commodities intelligence", lastUpdate: new Date(Date.now() - 45000), conflictWarnings: [], credibilityHistory: 96, category: "News" },
      { id: "s3", name: "CFTC Commitment of Traders", tier: "primary", trustScore: 99, freshness: "delayed", status: "active", relevance: "Institutional positioning data", lastUpdate: new Date(Date.now() - 3 * 86400000), conflictWarnings: [], credibilityHistory: 99, category: "Positioning" },
      { id: "s4", name: "Fed Economic Data (FRED)", tier: "primary", trustScore: 98, freshness: "recent", status: "active", relevance: "Macroeconomic indicators", lastUpdate: new Date(Date.now() - 86400000), conflictWarnings: [], credibilityHistory: 99, category: "Macro" },
      { id: "s5", name: "EIA Petroleum Status", tier: "primary", trustScore: 96, freshness: "recent", status: "active", relevance: "Oil inventory and supply data", lastUpdate: new Date(Date.now() - 2 * 86400000), conflictWarnings: [], credibilityHistory: 97, category: "Supply Data" },
      { id: "s6", name: "World Gold Council", tier: "secondary", trustScore: 91, freshness: "recent", status: "active", relevance: "Gold demand and supply analysis", lastUpdate: new Date(Date.now() - 5 * 86400000), conflictWarnings: [], credibilityHistory: 93, category: "Research" },
      { id: "s7", name: "OPEC Monthly Report", tier: "secondary", trustScore: 78, freshness: "delayed", status: "active", relevance: "Oil production and outlook (biased source — adjusted weighting)", lastUpdate: new Date(Date.now() - 15 * 86400000), conflictWarnings: ["Known production quota bias"], credibilityHistory: 75, category: "Supply Data" },
      { id: "s8", name: "Geopolitical Risk Index", tier: "secondary", trustScore: 84, freshness: "recent", status: "active", relevance: "Geopolitical tension quantification", lastUpdate: new Date(Date.now() - 86400000), conflictWarnings: [], credibilityHistory: 86, category: "Geopolitical" },
      { id: "s9", name: "Social Sentiment Aggregator", tier: "tertiary", trustScore: 62, freshness: "realtime", status: "active", relevance: "Crowd sentiment from financial social media", lastUpdate: new Date(Date.now() - 60000), conflictWarnings: ["High noise ratio", "Bot activity detected"], credibilityHistory: 58, category: "Sentiment" },
      { id: "s10", name: "Technical Analysis Wire", tier: "secondary", trustScore: 72, freshness: "recent", status: "degraded", relevance: "Third-party technical analysis signals", lastUpdate: new Date(Date.now() - 4 * 3600000), conflictWarnings: ["Signal latency increased"], credibilityHistory: 76, category: "Technical" },
      { id: "s11", name: "Central Bank Watch", tier: "secondary", trustScore: 88, freshness: "recent", status: "active", relevance: "Central bank policy and speech analysis", lastUpdate: new Date(Date.now() - 12 * 3600000), conflictWarnings: [], credibilityHistory: 90, category: "Macro" },
      { id: "s12", name: "Crypto Correlation Feed", tier: "tertiary", trustScore: 55, freshness: "realtime", status: "excluded", relevance: "Bitcoin-gold correlation tracker (excluded: unreliable)", lastUpdate: new Date(Date.now() - 7 * 86400000), conflictWarnings: ["Correlation model unstable", "Data quality issues"], credibilityHistory: 50, category: "Correlation" },
    ],
    overallDataIntegrity: 89,
  });
  res.json(data);
});

export default router;
