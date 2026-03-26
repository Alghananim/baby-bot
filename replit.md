# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS v4 + Framer Motion

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server with mock trading data
│   └── ai-trading-command/ # Baby Bot Trading Companion (React + Vite)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Baby Bot Trading Companion

A premium, cute, single-screen AI trading companion for GOLD and OIL markets. Features a pink, emotionally-alive full-body baby bot character as the centerpiece with an iPhone-style icon grid command center.

### Design System
- **Theme**: Dark premium with soft pink accents (HSL 338 76% 65%)
- **Fonts**: Nunito (body), Quicksand (display headings)
- **Colors**: Deep dark plum-black backgrounds, pink primary, emerald success, rose-red destructive, amber warning
- **Glass surfaces**: Semi-transparent cards with backdrop blur (`glass-soft`, `glass-indicator`)
- **Animations**: Framer Motion breathing, blinking, floating, mood reactions
- **Single screen**: Bot centered as hero, iPhone-style icon grid below, bottom input bar

### Baby Bot Character (SVG)
- Full-body cute chubby pink baby with big eyes, rosy cheeks, little ears, arms with round hands, stubby legs with round feet
- Same pink gradient material (radial gradient from light pink 84% to deep pink 55%)
- Live reactions: blinking (randomized 2.5-5.5s), breathing (scale pulse), floating (y-axis bob)
- 8 mood expressions: happy, thinking, alert, excited, sleeping, analyzing, confident, concerned
- Speaking mode: mouth path animates, pulse waves radiate outward
- Arms animate based on mood (wave when excited, subtle gesture when thinking)
- **NEVER animate SVG cx/cy/r directly with Framer Motion** — use scale/rotate transforms on `<motion.g>` with explicit `transformOrigin`
- **Mouth animation must be conditional**: static `<path>` when not speaking, `<motion.path>` when speaking — prevents undefined `d` attribute errors

### iPhone-Style Icon Grid (32 Tiles)
32 interactive icon tiles in a responsive grid (4 cols mobile, 5 cols tablet, 7 cols desktop, 8 cols large):
- **Row 1**: Mind (active/total), Health (%), Active (Live/Off), Trades (total + open), Wins (count + rate), Losses (total), Mood (state + calmness), Gold ($price)
- **Row 2**: Oil ($price), News (high impact), Regime (market regime), Risk (danger %), Sources (integrity %), Alerts (count + unread), Status (current state), Profit (total return)
- **Row 3**: Memory (lessons + patterns), Decision (last outcome), Refusals (count + blocks), Freeze (emergency state), Log (transparency events), Professor (pending reviews), Controls (owner room), Mode (execution mode)
- **Row 4**: Command (quick actions), Analyze (decision pipeline), Exec Gate (execution safety), Backtest (completed + sharpe), Paper (open positions + WR), Audit (today entries + unread), Grade (overall grade + score), Feed (live news from Finnhub)

### Detail Bottom Sheets
Each of the 32 icon tiles opens a `DetailSheet` — an accessible bottom sheet with:
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` for title
- Escape key dismissal + backdrop click close
- Focus management (auto-focus close button, restore focus on close)
- Spring animation (damping 28, stiffness 300)
- Rich data display: `DetailRow`, `DetailCard`, `DetailBadge`, `DetailText` components
- Bot mood changes when tapping different icons (e.g., excited for wins, concerned for losses)

### Heartbeat System
- `HeartbeatIndicator.tsx` — Pulsing dot in status bar synced to bot BPM
- `HeartbeatBpm` — Displays live BPM value
- `LastUpdateTime` — Shows time since last market data fetch
- Polls `/api/heartbeat` every 5 seconds for live system pulse

### Key Components
- `BabyBot.tsx` — Full-body SVG character with mood system
- `DetailSheet.tsx` — Accessible bottom sheet + detail display components
- `HeartbeatIndicator.tsx` — Heartbeat pulse, BPM, last update indicators
- `Home.tsx` — Main single-screen layout (~430 lines) with all data hooks and 33 tile/panel mappings
- `components/panels/index.tsx` — All 33 panel components extracted as named exports
- `hooks/use-baby-api.ts` — 25 custom typed hooks (heartbeat, decisions, refusals, system-health, emergency, source-health, market-regime, news, mind-coordination, risk-engine, memory, professor, controls, transparency, live-news, execution-safety, backtesting, paper-trading, audit-log, performance-review, databento)
- `mock-data.ts` — Rich mock data for all 13 API data types

### Live Market Data Integration
- **Finnhub API** (via `FINNHUB_API_KEY`): Live gold and oil prices derived from GLD and USO ETFs
- **Service**: `artifacts/api-server/src/services/finnhub.ts` — cached quotes (30s TTL), graceful fallback to mock data
- **ETF-to-Spot conversion**: GLD × 7.3 ≈ Gold spot, USO × 0.62 ≈ WTI Crude spot
- **Live News**: `services/live-news.ts` — Finnhub general news endpoint (120s cache), asset classification (gold/oil/both/general), fallback to curated mock news
- **Databento API** (`DATABENTO_API_KEY`): Live CME Globex futures — GC.FUT (Gold) and CL.FUT (Crude Oil), free tier with ~8-10h delay
  - **Service**: `artifacts/api-server/src/services/databento.ts` — OHLCV-1h bars, front-month picking by highest volume, 5min cache
  - **Route**: `artifacts/api-server/src/routes/databento.ts` — `/api/databento`
  - **Hook**: `useDatabento()` in `use-baby-api.ts` — 5min refetch interval
  - **Panel**: `DatabentoPanel` in `components/panels/index.tsx` — Gold/Oil CME futures, Finnhub comparison
  - **Tile**: "Databento" tile (#33) in Home.tsx grid — shows gold close price, status badge
  - **Auth**: Basic auth with `DATABENTO_API_KEY:` (colon-terminated), fixed-point prices (÷1e9)
  - **Error handling**: Returns "unavailable" with error message when no data in window, "error" on fetch failure

### API Endpoints (28 routes)
Most endpoints serve rich mock data; `/api/market` serves **live prices** from Finnhub with mock data fallback:

**Core Bot:**
- `GET /api/bot/state` — Bot state, mood, confidence, operational mode
- `POST /api/bot/ask` — Ask a question
- `GET /api/internal-state` — Emotional-operational state matrix
- `GET /api/learning` — Learning and review data

**Intelligence:**
- `GET /api/minds` — All 12 AI mind modules
- `GET /api/minds/coordination` — Mind coordination with consensus + conflicts
- `GET /api/minds/engine/:mindId` — Individual mind engine details
- `GET /api/decisions` — Decision state, history, pipeline stage
- `GET /api/decisions/last` — Last decision with reasoning chain
- `GET /api/refusals` — Refusal summary, active blocks, top reasons

**Market:**
- `GET /api/market` — Gold and oil market data (live Finnhub prices)
- `GET /api/market/regime` — Market regime engine (trending/ranging/volatile for each asset)
- `GET /api/trades` — Trades with filtering by status/asset
- `GET /api/sources` — Data source trust levels
- `GET /api/sources/health` — Source intelligence with trust scoring + conflict detection
- `GET /api/alerts` — Categorized alerts
- `GET /api/news` — News intelligence with sentiment analysis
- `GET /api/news/live` — Live news from Finnhub API with asset classification

**Risk & Execution:**
- `GET /api/risk` — Multi-dimension risk report with positions + safety checks
- `GET /api/execution/safety` — Execution safety gate status, pre-trade checks, circuit breakers

**Phase 4 Systems:**
- `GET /api/backtesting` — Backtesting dashboard with results, configs, best strategy
- `GET /api/paper-trading` — Paper trading dashboard with positions, comparison to live
- `GET /api/audit` — Audit trail with severity levels, action breakdown, acknowledgement
- `GET /api/performance/review` — Performance review with grades, period analysis, mind ranking, recommendations
- `GET /api/databento` — CME Globex futures (Gold GC.FUT + Oil CL.FUT) with Finnhub comparison

**System:**
- `GET /api/heartbeat` — System pulse, BPM, data freshness, connection health
- `GET /api/system-health` — Multi-dimensional health report (data, sources, minds, decisions, execution, memory, infrastructure)
- `GET /api/performance` — Performance metrics with equity curve
- `GET /api/transparency` — Transparency log entries

**Controls:**
- `GET /api/controls` — Owner control settings
- `PUT /api/controls` — Update controls
- `GET /api/emergency/state` — Emergency state
- `POST /api/emergency/freeze` — Activate freeze
- `POST /api/emergency/unfreeze` — Deactivate freeze
- `GET /api/memory` — Memory system with lessons, patterns, drift detection
- `GET /api/professor` — Professor mode with reviews, guardrails, auto-learn scope

### Backend Services (13 services)
- `services/finnhub.ts` — Live market data from Finnhub (GLD/USO ETF proxy with caching)
- `services/live-news.ts` — Live news from Finnhub with asset classification + fallback
- `services/heartbeat.ts` — System pulse tracking, data freshness, connection health
- `services/decisions.ts` — Decision history with reasoning chains and scoring
- `services/refusals.ts` — Refusal intelligence with active blocks and accuracy tracking
- `services/system-health.ts` — Multi-dimensional health checks across 7 system dimensions
- `services/source-intelligence.ts` — Source profiles, trust scoring, conflict detection
- `services/market-regime.ts` — Market regime engine (trending/ranging/volatile per asset)
- `services/news-intelligence.ts` — News feed with sentiment analysis
- `services/mind-engine.ts` — 12-Mind profiles with coordination + consensus
- `services/risk-engine.ts` — Multi-dimension risk analysis with positions + safety
- `services/memory-system.ts` — Lessons, patterns, drift detection, calibration
- `services/professor-mode.ts` — Professor review queue, guardrails, auto-learn scope
- `services/execution-safety.ts` — Pre-trade checks, circuit breakers, execution gate
- `services/backtesting.ts` — Backtest configs, results, strategy comparison
- `services/paper-trading.ts` — Paper trading positions, paper vs live comparison
- `services/audit-log.ts` — Audit trail with severity, actor, reversibility tracking
- `services/performance-review.ts` — Performance grades, period analysis, mind ranking

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)
Express 5 API server with mock trading data routes.

### `artifacts/ai-trading-command` (`@workspace/ai-trading-command`)
React + Vite frontend. Pink-themed Baby Bot trading companion with full-body character and iPhone-style icon grid.

### `lib/api-spec` (`@workspace/api-spec`)
OpenAPI 3.1 spec with full trading intelligence API schema.
Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` / `lib/api-client-react`
Generated Zod schemas and React Query hooks from the OpenAPI spec.

### `lib/db` (`@workspace/db`)
Database layer using Drizzle ORM with PostgreSQL.

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`.
