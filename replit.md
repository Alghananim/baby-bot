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
- **Frontend**: React + Vite + Tailwind CSS v4 + Framer Motion + Recharts

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server with mock trading data
│   └── ai-trading-command/ # ARIA AI Trading Command Center (React + Vite)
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

## AI Trading Command Center (ARIA)

A private AI trading intelligence platform focused on GOLD and OIL. Features a living, emotionally present AI bot named ARIA (Adaptive Risk Intelligence Analyst).

### Design System
- **Theme**: Dark premium with signature pink accents (HSL 330 80% 55%)
- **Fonts**: Manrope (body), Outfit (display headings)
- **Colors**: Dark blue-gray backgrounds, pink primary, emerald success, rose-red destructive, amber warning, deep violet secondary
- **Glass panels**: Semi-transparent card surfaces with backdrop blur
- **Animations**: Framer Motion page transitions, breathing bot avatar, pulse effects

### Pages (13 sections)
1. **Home (Command Center)** — Animated bot avatar, Ask ARIA input, gold/oil prices, quick stats
2. **Minds** — 12 AI mind modules as living cards with confidence/health/state
3. **Internal State** — Radar chart of cognitive footprint, state history, active processes
4. **Trades** — Open/closed/paper trades with P&L, supporting minds, entry reasons
5. **Market Room** — Gold & oil strategic analysis with key levels, regime, volatility
6. **Performance** — Equity curve, returns, win rate, Sharpe ratio, gold vs oil breakdown
7. **Sources** — Data source trust scores, tiers, freshness, credibility
8. **Transparency Log** — Decision timeline with mind alignment/opposition details
9. **Learning & Review** — Lessons, pattern recognitions, adaptation history
10. **Alerts** — Categorized alerts (opportunity, warning, risk, emergency)
11. **Owner Controls** — Execution lock, mode switching, risk ceiling, safe mode
12. **Settings** — General preferences
13. **Emergency** — System freeze/unfreeze controls

### API Endpoints
All endpoints serve rich mock data simulating an active trading intelligence system:
- `GET /api/bot/state` — Bot state, mood, confidence, operational mode
- `POST /api/bot/ask` — Ask ARIA a question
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
Express 5 API server with mock trading data routes for ARIA.

### `artifacts/ai-trading-command` (`@workspace/ai-trading-command`)
React + Vite frontend. Pink-themed dark premium AI trading command center.

### `lib/api-spec` (`@workspace/api-spec`)
OpenAPI 3.1 spec with full trading intelligence API schema.
Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` / `lib/api-client-react`
Generated Zod schemas and React Query hooks from the OpenAPI spec.

### `lib/db` (`@workspace/db`)
Database layer using Drizzle ORM with PostgreSQL.

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`.
