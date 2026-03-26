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

### iPhone-Style Icon Grid
14 interactive icon tiles in a responsive grid (4 cols mobile, 5 cols tablet, 7 cols desktop):
- Mind (active/total), Health (%), Active (Live/Off), Trades (total + open), Wins (count + rate), Losses (total), Mood (state + calmness)
- Market (gold price), Risk (danger %), Sources (integrity %), Alerts (count + unread), Status (current state), Profit (total return), Memory (lessons)

### Detail Bottom Sheets
Each icon tile opens a `DetailSheet` — an accessible bottom sheet with:
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` for title
- Escape key dismissal + backdrop click close
- Focus management (auto-focus close button, restore focus on close)
- Spring animation (damping 28, stiffness 300)
- Rich data display: `DetailRow`, `DetailCard`, `DetailBadge`, `DetailText` components
- Bot mood changes when tapping different icons (e.g., excited for wins, concerned for losses)

### Key Components
- `BabyBot.tsx` — Full-body SVG character with mood system
- `DetailSheet.tsx` — Accessible bottom sheet + detail display components
- `Home.tsx` — Main single-screen layout with all data hooks and 14 sheet panels
- `mock-data.ts` — Rich mock data for all 13 API data types

### Live Market Data Integration
- **Finnhub API** (via `FINNHUB_API_KEY`): Live gold and oil prices derived from GLD and USO ETFs
- **Service**: `artifacts/api-server/src/services/finnhub.ts` — cached quotes (30s TTL), graceful fallback to mock data
- **ETF-to-Spot conversion**: GLD × 7.3 ≈ Gold spot, USO × 0.62 ≈ WTI Crude spot
- **Databento API** (`DATABENTO_API_KEY`): Available for future professional futures data integration

### API Endpoints
Most endpoints serve rich mock data; `/api/market` serves **live prices** from Finnhub with mock data fallback:
- `GET /api/bot/state` — Bot state, mood, confidence, operational mode
- `POST /api/bot/ask` — Ask a question
- `GET /api/internal-state` — Emotional-operational state matrix
- `GET /api/minds` — All 12 AI mind modules
- `GET /api/minds/:mindId` — Individual mind details
- `GET /api/trades` — Trades with filtering by status/asset
- `GET /api/trades/:tradeId` — Trade details
- `GET /api/market` — Gold and oil market data
- `GET /api/sources` — Data source trust levels
- `GET /api/alerts` — Categorized alerts
- `POST /api/alerts/:alertId/dismiss` — Dismiss an alert
- `GET /api/performance` — Performance metrics with equity curve
- `GET /api/transparency` — Transparency log entries
- `GET /api/controls` — Owner control settings
- `PUT /api/controls` — Update controls
- `GET /api/emergency/state` — Emergency state
- `POST /api/emergency/freeze` — Activate freeze
- `POST /api/emergency/unfreeze` — Deactivate freeze
- `GET /api/learning` — Learning and review data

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
