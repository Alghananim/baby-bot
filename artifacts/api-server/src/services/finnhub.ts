const FINNHUB_BASE = "https://finnhub.io/api/v1";
const API_KEY = process.env.FINNHUB_API_KEY ?? "";

interface FinnhubQuote {
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
  pc: number;
  t: number;
}

interface CachedQuote {
  data: FinnhubQuote;
  fetchedAt: number;
}

const cache = new Map<string, CachedQuote>();
const CACHE_TTL_MS = 30_000;

async function fetchQuote(symbol: string): Promise<FinnhubQuote | null> {
  const cached = cache.get(symbol);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const url = `${FINNHUB_BASE}/quote?symbol=${encodeURIComponent(symbol)}&token=${API_KEY}`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(8000) });

    if (!resp.ok) {
      console.error(`Finnhub ${symbol}: HTTP ${resp.status}`);
      return cached?.data ?? null;
    }

    const data = (await resp.json()) as FinnhubQuote;

    if (!data || data.c === 0) {
      console.warn(`Finnhub ${symbol}: no price data`);
      return cached?.data ?? null;
    }

    cache.set(symbol, { data, fetchedAt: Date.now() });
    return data;
  } catch (err) {
    console.error(`Finnhub ${symbol} fetch error:`, err);
    return cached?.data ?? null;
  }
}

export interface LiveMarketQuote {
  currentPrice: number;
  change24h: number;
  changePercent24h: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  timestamp: number;
}

const GLD_TO_GOLD_RATIO = 7.3;
const USO_TO_OIL_RATIO = 0.62;

function etfToSpot(q: FinnhubQuote, ratio: number): LiveMarketQuote {
  return {
    currentPrice: parseFloat((q.c * ratio).toFixed(2)),
    change24h: parseFloat((q.d * ratio).toFixed(2)),
    changePercent24h: parseFloat(q.dp.toFixed(2)),
    high: parseFloat((q.h * ratio).toFixed(2)),
    low: parseFloat((q.l * ratio).toFixed(2)),
    open: parseFloat((q.o * ratio).toFixed(2)),
    previousClose: parseFloat((q.pc * ratio).toFixed(2)),
    timestamp: q.t,
  };
}

export async function getGoldQuote(): Promise<LiveMarketQuote | null> {
  const q = await fetchQuote("GLD");
  return q ? etfToSpot(q, GLD_TO_GOLD_RATIO) : null;
}

export async function getOilQuote(): Promise<LiveMarketQuote | null> {
  const q = await fetchQuote("USO");
  return q ? etfToSpot(q, USO_TO_OIL_RATIO) : null;
}

export async function getBothQuotes(): Promise<{
  gold: LiveMarketQuote | null;
  oil: LiveMarketQuote | null;
}> {
  const [gold, oil] = await Promise.all([getGoldQuote(), getOilQuote()]);
  return { gold, oil };
}
