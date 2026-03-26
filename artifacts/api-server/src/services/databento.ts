const DATABENTO_BASE = "https://hist.databento.com/v0";
const API_KEY = process.env.DATABENTO_API_KEY ?? "";
const FIXED_POINT_DIVISOR = 1e9;

interface DatabentoCandleRaw {
  hd: {
    ts_event: string;
    rtype: number;
    publisher_id: number;
    instrument_id: number;
  };
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
}

interface CachedFuturesData {
  data: DatabentoCandleRaw[];
  fetchedAt: number;
}

const cache = new Map<string, CachedFuturesData>();
const CACHE_TTL_MS = 300_000;

function getDelayedWindow(): { start: string; end: string } {
  const now = Date.now();
  const end = new Date(now - 9 * 3600_000);
  const start = new Date(now - 10 * 3600_000);
  return {
    start: start.toISOString().replace("Z", "000Z"),
    end: end.toISOString().replace("Z", "000Z"),
  };
}

async function fetchFuturesOHLCV(symbol: string): Promise<DatabentoCandleRaw[]> {
  const cacheKey = symbol;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  if (!API_KEY) return [];

  const { start, end } = getDelayedWindow();

  try {
    const params = new URLSearchParams({
      dataset: "GLBX.MDP3",
      symbols: symbol,
      schema: "ohlcv-1h",
      start,
      end,
      encoding: "json",
      stype_in: "parent",
    });

    const resp = await fetch(`${DATABENTO_BASE}/timeseries.get_range`, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${Buffer.from(API_KEY + ":").toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
      signal: AbortSignal.timeout(8000),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error(`Databento ${symbol}: HTTP ${resp.status}`, errText.slice(0, 200));
      return cached?.data ?? [];
    }

    const text = await resp.text();
    const lines = text.trim().split("\n").filter(Boolean);
    const records: DatabentoCandleRaw[] = [];
    for (const line of lines) {
      try {
        records.push(JSON.parse(line));
      } catch { /* skip malformed lines */ }
    }

    cache.set(cacheKey, { data: records, fetchedAt: Date.now() });
    return records;
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    const isTimeout = errMsg.includes("timeout") || errMsg.includes("abort");
    if (!isTimeout) {
      console.error(`Databento ${symbol} fetch error:`, errMsg);
    }
    return cached?.data ?? [];
  }
}

function toPrice(fixedPoint: string): number {
  const val = Number(fixedPoint) / FIXED_POINT_DIVISOR;
  return Math.abs(val);
}

function pickFrontMonth(records: DatabentoCandleRaw[]): DatabentoCandleRaw | null {
  if (records.length === 0) return null;
  const positive = records.filter(r => Number(r.close) > 0 && Number(r.volume) > 0);
  if (positive.length === 0) return null;
  positive.sort((a, b) => Number(b.volume) - Number(a.volume));
  return positive[0];
}

export interface DatabentoFuturesQuote {
  symbol: string;
  instrumentId: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: string;
  delayedBy: string;
}

export interface DatabentoReport {
  timestamp: string;
  status: "live" | "delayed" | "unavailable" | "error";
  apiKeyConfigured: boolean;
  dataSource: "GLBX.MDP3";
  delayNote: string;
  gold: DatabentoFuturesQuote | null;
  oil: DatabentoFuturesQuote | null;
  allGoldContracts: number;
  allOilContracts: number;
  comparison: {
    goldFinnhubProxy: number | null;
    goldDatabento: number | null;
    oilFinnhubProxy: number | null;
    oilDatabento: number | null;
    goldDelta: number | null;
    oilDelta: number | null;
    note: string;
  } | null;
  error?: string;
}

export async function getDatabentoReport(finnhubGold: number | null, finnhubOil: number | null): Promise<DatabentoReport> {
  if (!API_KEY) {
    return {
      timestamp: new Date().toISOString(),
      status: "unavailable",
      apiKeyConfigured: false,
      dataSource: "GLBX.MDP3",
      delayNote: "DATABENTO_API_KEY not configured",
      gold: null,
      oil: null,
      allGoldContracts: 0,
      allOilContracts: 0,
      comparison: null,
    };
  }

  try {
    const [goldRecords, oilRecords] = await Promise.all([
      fetchFuturesOHLCV("GC.FUT"),
      fetchFuturesOHLCV("CL.FUT"),
    ]);

    const goldFront = pickFrontMonth(goldRecords);
    const oilFront = pickFrontMonth(oilRecords);

    const goldQuote: DatabentoFuturesQuote | null = goldFront ? {
      symbol: "GC.FUT",
      instrumentId: goldFront.hd.instrument_id,
      open: toPrice(goldFront.open),
      high: toPrice(goldFront.high),
      low: toPrice(goldFront.low),
      close: toPrice(goldFront.close),
      volume: Number(goldFront.volume),
      timestamp: new Date(Number(goldFront.hd.ts_event) / 1e6).toISOString(),
      delayedBy: "~8-10 hours (free tier)",
    } : null;

    const oilQuote: DatabentoFuturesQuote | null = oilFront ? {
      symbol: "CL.FUT",
      instrumentId: oilFront.hd.instrument_id,
      open: toPrice(oilFront.open),
      high: toPrice(oilFront.high),
      low: toPrice(oilFront.low),
      close: toPrice(oilFront.close),
      volume: Number(oilFront.volume),
      timestamp: new Date(Number(oilFront.hd.ts_event) / 1e6).toISOString(),
      delayedBy: "~8-10 hours (free tier)",
    } : null;

    const goldDb = goldQuote?.close ?? null;
    const oilDb = oilQuote?.close ?? null;

    let comparison: DatabentoReport["comparison"] = null;
    if (goldDb || oilDb) {
      comparison = {
        goldFinnhubProxy: finnhubGold,
        goldDatabento: goldDb,
        oilFinnhubProxy: finnhubOil,
        oilDatabento: oilDb,
        goldDelta: (finnhubGold && goldDb) ? parseFloat((finnhubGold - goldDb).toFixed(2)) : null,
        oilDelta: (finnhubOil && oilDb) ? parseFloat((finnhubOil - oilDb).toFixed(2)) : null,
        note: "Databento shows delayed CME futures (free tier ~8-10h delay). Finnhub shows real-time ETF proxy. Differences are expected due to timing, contango/backwardation, and ETF tracking error.",
      };
    }

    const hasData = goldQuote !== null || oilQuote !== null;

    return {
      timestamp: new Date().toISOString(),
      status: hasData ? "delayed" : "unavailable",
      apiKeyConfigured: true,
      dataSource: "GLBX.MDP3",
      delayNote: hasData
        ? "Free tier provides 8-10 hour delayed CME Globex data. Upgrade for real-time."
        : "No futures data available in the current time window. CME may be closed or data not yet published.",
      gold: goldQuote,
      oil: oilQuote,
      allGoldContracts: goldRecords.filter(r => Number(r.close) > 0).length,
      allOilContracts: oilRecords.filter(r => Number(r.close) > 0).length,
      comparison,
      ...(!hasData ? { error: "No valid futures records returned for GC.FUT or CL.FUT in delayed window." } : {}),
    };
  } catch (err) {
    return {
      timestamp: new Date().toISOString(),
      status: "error",
      apiKeyConfigured: true,
      dataSource: "GLBX.MDP3",
      delayNote: "",
      gold: null,
      oil: null,
      allGoldContracts: 0,
      allOilContracts: 0,
      comparison: null,
      error: String(err),
    };
  }
}
