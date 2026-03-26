export type RegimeType = "trending_up" | "trending_down" | "ranging" | "volatile" | "breakout" | "crisis" | "consolidation";
export type RegimeConfidence = "high" | "medium" | "low";

export interface AssetRegime {
  asset: "gold" | "oil";
  currentRegime: RegimeType;
  confidence: RegimeConfidence;
  confidenceScore: number;
  duration: string;
  since: string;
  previousRegime: RegimeType;
  transitionProbability: number;
  volatilityLevel: number;
  trendStrength: number;
  supportingSignals: string[];
  warningSignals: string[];
  recommendation: string;
}

export interface MarketRegimeReport {
  timestamp: string;
  goldRegime: AssetRegime;
  oilRegime: AssetRegime;
  crossAssetCorrelation: number;
  correlationTrend: "strengthening" | "weakening" | "stable";
  macroEnvironment: string;
  riskEnvironment: "low" | "moderate" | "elevated" | "high" | "extreme";
  keyMacroFactors: string[];
}

export function getMarketRegime(): MarketRegimeReport {
  return {
    timestamp: new Date().toISOString(),
    goldRegime: {
      asset: "gold",
      currentRegime: "trending_up",
      confidence: "high",
      confidenceScore: 87,
      duration: "12 days",
      since: new Date(Date.now() - 12 * 86400000).toISOString(),
      previousRegime: "consolidation",
      transitionProbability: 18,
      volatilityLevel: 35,
      trendStrength: 72,
      supportingSignals: [
        "DXY weakness persisting",
        "Real yields declining",
        "Central bank buying sustained",
        "Technical breakout above $3,020 confirmed",
      ],
      warningSignals: [
        "RSI approaching overbought on daily",
        "Retail positioning becoming crowded long",
      ],
      recommendation: "Maintain bullish bias with trailing stops. Watch for exhaustion near $3,100 resistance.",
    },
    oilRegime: {
      asset: "oil",
      currentRegime: "ranging",
      confidence: "medium",
      confidenceScore: 64,
      duration: "8 days",
      since: new Date(Date.now() - 8 * 86400000).toISOString(),
      previousRegime: "trending_down",
      transitionProbability: 42,
      volatilityLevel: 52,
      trendStrength: 28,
      supportingSignals: [
        "Range bound between $68-$72",
        "OPEC maintaining production targets",
      ],
      warningSignals: [
        "Geopolitical supply risk elevated",
        "EIA inventory data pending",
        "Implied volatility rising in options",
        "Correlation with equities weakening",
      ],
      recommendation: "Avoid directional bias. Wait for range breakout with volume confirmation before entry.",
    },
    crossAssetCorrelation: -0.32,
    correlationTrend: "weakening",
    macroEnvironment: "Moderately hawkish central bank stance with softening growth expectations. Dollar weakness supporting commodities selectively.",
    riskEnvironment: "moderate",
    keyMacroFactors: [
      "Fed rate decision pending — market pricing 60% probability of hold",
      "China manufacturing PMI showing contraction",
      "US Treasury yields curve re-steepening",
      "Middle East tensions affecting oil supply routes",
      "European energy policy shifts impacting long-term demand",
    ],
  };
}
