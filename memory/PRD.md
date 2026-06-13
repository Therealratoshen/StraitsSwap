# StraitsSwap — Product Requirements & Progress

## Original problem statement
Build StraitsSwap (the on-chain liquidity venue for XIDR — Indonesian rupiah stablecoin) per the attached PRD. Hero section uses the user-provided MP4 video background. Brand spelling: **StraitsSwap** (with an "s").

User choices for Phase-1 build:
- **Scope**: Full Phase 1 PRD attempt (landing + swap + LP portal + history + status + risk + docs)
- **Wallet**: Real Phantom/Solflare/Backpack/WalletConnect UI buttons (no real chain execution — providers fall back to demo Solana address when extension is missing)
- **Brand**: StraitsSwap
- **Live data**: Realistic baseline + animated/changing numbers
- **Design**: Strictly follow PRD Appendix A (no overrides)

## Architecture
- **Backend**: FastAPI + MongoDB (motor). All endpoints under `/api`. Seed runs on startup.
- **Frontend**: React 19 + react-router-dom + Tailwind + shadcn/ui + recharts + sonner.
- **Wallet**: window.phantom.solana / window.solflare / window.backpack with demo fallback; persisted to localStorage.
- **Quotes**: In-memory dict with 15s TTL; debounced fetch from SwapCard.
- **Animated stats**: client-side LiveNumber component eases between values; Home page mutates state every 3.5s.

## Brand & Design tokens
Strait Teal `#0A6E6E`, Deep Navy `#0F1E3D`, Warm Coral `#FF6B6B`, XIDR Gold `#F59E0B`, Canvas `#FAFBFC`, Surface `#F3F5F7`. Inter (display + body) + JetBrains Mono (numbers, tabular).

## What's been implemented (2026-06-13)
- Landing page (Home) with MP4 hero background video, brand intro, hero swap card, animated stats bar, "Why us" feature grid, supported pairs list, business/MM CTAs, footer.
- Swap page with full SwapCard (asset picker for XIDR/USDC/USDT/ETH/BTC, debounced quote fetch, 15s timer auto-refresh, fee breakdown accordion, slippage presets + custom, single-click flow through risk modal, receipt overlay with tx hash + Solscan link, ticker, live pool stats sidebar, recent swaps list).
- Pools page (live + Phase-2 cards, MM CTA).
- Pool Detail (TVL/Vol/APY/Spread, recharts area chart with 7d/30d/90d toggle, deposit/positions tabs, deposit flow that updates pool TVL, withdraw flow).
- History page (filters by status, pair, scope; CSV export; volume + fill rate summary).
- Status page (overall + 7 components with 30d uptime sparklines + incident history + subscribe form).
- Risk page (issuer disclosure, depeg, smart contract, IL, counterparty, jurisdiction + depeg-event protocol table).
- Docs page (quickstart, auth, REST endpoints, WebSocket, webhooks, errors with copy-to-clipboard code samples).
- Navbar (logo, links, wallet pill with menu) + Footer (mandatory disclosures D1/D5).
- Disclosure banner component, Risk acknowledgement modal (gates first swap), Wallet modal (4 providers).

## Backend endpoints (all under /api)
- `GET  /health`, `GET /assets`, `GET /stats`
- `GET  /pools`, `GET /pools/{id}`, `GET /pools/{id}/chart?range=7d|30d|90d`
- `POST /quote`, `POST /swap`
- `GET  /transactions`, `GET /transactions/{hash}`
- `POST /lp/positions`, `GET /lp/positions?wallet=...`, `DELETE /lp/positions/{id}`
- `GET  /status`, `POST /notifications/subscribe`

## Test status
- Iteration 1 → 1 backend fix (range shadowing in chart endpoint), 1 MEDIUM frontend bug (risk modal didn't chain to swap), 1 LOW a11y warning. All fixed.
- Iteration 2 → 18/18 backend pass, 100% frontend pass, no console errors. **Production-ready for Phase 1 UI/UX.**

## Mocked / simulated
- **All on-chain execution is simulated.** No real smart contracts are deployed; `/api/swap` returns a generated tx_hash and explorer URL. The frontend never signs a real transaction even when Phantom is installed (demo flow only).
- **Live price data is simulated** — RATES dict and a per-call mid-market drift. No external price feed integration.
- **Wallet connect** falls back to a generated Solana-style address when the extension isn't present (testing environment uses this).
- **LP earned fees** are computed from time-elapsed * APY, not from real fee accrual.

## Backlog / next priorities (P0 → P2)
- **P0**: Wire actual Solana wallet adapters (`@solana/wallet-adapter-react`) + real on-chain `swap` via Jupiter / custom SwapRouter program; replace `/api/swap` simulation.
- **P0**: Move quote registry from in-memory dict to Mongo with TTL index (multi-worker safety).
- **P1**: WebSocket stream for prices and pool events.
- **P1**: Bahasa Indonesia i18n.
- **P1**: Real charting via Helius/Birdeye for `pool/{id}/chart` (currently random walk around base TVL).
- **P2**: Notifications dispatcher (email/Telegram/Discord) — endpoint exists, no sender.
- **P2**: Admin panel for incidents/maintenance windows.
- **P2**: Mobile responsive polish for History table & Pool Detail sidebar.

## Next action items for the user
1. Approve UX before wiring real on-chain swap logic.
2. Decide on Jupiter aggregator vs. custom SwapRouter for execution layer.
3. Provide MM (market maker) onboarding flow content for Pools → MM CTA.
4. Configure status-page subscription channels (SendGrid / Telegram bot token).
