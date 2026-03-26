# Workspace

## Overview

This project is a pnpm workspace monorepo using TypeScript, designed for a premium AI trading companion. The core idea is a single-screen application featuring an emotionally-alive baby bot character that guides users in GOLD and OIL markets. It aims to provide advanced trading intelligence, real-time market data, and robust risk management through an intuitive, visually engaging interface. The project integrates both mock and production-grade backend services with a PostgreSQL database and Drizzle ORM.

## User Preferences

I prefer iterative development with a focus on delivering working features incrementally. I appreciate detailed explanations for complex architectural decisions and technical implementations. Before making any major changes or refactoring large parts of the codebase, please ask for my approval. Ensure the frontend remains responsive and visually consistent with the established design system.

## System Architecture

The project is structured as a pnpm monorepo with separate packages for the API server, frontend, and shared libraries.

**Frontend (`artifacts/ai-trading-command`):**
- Built with React, Vite, Tailwind CSS v4, and Framer Motion.
- **Design System:** Dark premium theme with soft pink accents (HSL 338 76% 65%), Nunito (body) and Quicksand (display) fonts, deep dark plum-black backgrounds, and glass-like semi-transparent cards.
- **Baby Bot Character:** An SVG-based full-body pink baby bot with reactive animations (breathing, blinking, floating, mood expressions). Moods (8 states: happy, thinking, alert, excited, sleeping, analyzing, confident, concerned) are dynamically animated, including mouth movements for speaking.
- **Interface:** Single-screen layout with the bot as the hero, an iPhone-style 32-tile icon grid for commands, and a bottom input bar.
- **Interactivity:** Each icon tile opens an accessible `DetailSheet` (bottom sheet) with rich data display components (`DetailRow`, `DetailCard`, `DetailBadge`, `DetailText`) and triggers bot mood changes.
- **Heartbeat System:** Visual indicators for system pulse, BPM, and last market data update.

**Backend (`artifacts/api-server`):**
- Express 5 API server.
- **Core Features:**
    - Bot state management, AI mind modules, decision pipelines, and refusal intelligence.
    - Market data (live and simulated), market regime analysis, trade management, data source intelligence, and alerts.
    - Multi-dimensional risk reporting, execution safety gates, and pre-trade checks.
    - Production-grade services for portfolio management, order management, paper trading, and advanced risk management, all backed by PostgreSQL.
- **API Design:** OpenAPI 3.1 specification, with generated Zod schemas and React Query hooks for type-safe API interactions.
- **Data Persistence:** PostgreSQL database managed with Drizzle ORM. The schema includes 10 tables for portfolios, positions, orders, fills, signals, audit events, daily snapshots, alerts, and system events.
- **Logging:** Structured JSON logging with correlation IDs.

**Monorepo Structure:**
- `artifacts/`: Contains the main applications (`api-server`, `ai-trading-command`).
- `lib/`: Contains shared libraries (`api-spec`, `api-client-react`, `api-zod`, `db`).
- **TypeScript:** Uses TypeScript 5.9 with `pnpm workspaces` and `composite: true` for efficient type-checking and project referencing.

## External Dependencies

- **API Framework:** Express 5
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **Validation:** Zod
- **API Codegen:** Orval (from OpenAPI spec)
- **Frontend Framework:** React
- **Build Tool (Frontend):** Vite
- **Styling Framework:** Tailwind CSS v4
- **Animation Library:** Framer Motion
- **Market Data:**
    - **Finnhub API:** For live Gold and Oil prices (via GLD and USO ETFs) and general news. Used by `finnhub.ts` and `live-news.ts` services.
    - **Databento API:** For delayed CME Globex futures data (Gold GC.FUT, Crude Oil CL.FUT). Used by `databento.ts` service.
- **Package Manager:** pnpm
- **Node.js Version:** 24
- **TypeScript Version:** 5.9
- **Bundler (Backend):** esbuild (for CJS bundle)