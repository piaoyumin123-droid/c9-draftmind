# C9 DraftMind — JetBrains Junie Engineering Guidelines

## 1. Mission & Product Scope
**C9 DraftMind** is a pro-tier League of Legends **Macro Scouting & Fearless Draft Management Platform** built for Cloud9 coaching staff for the *Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 (Category 2)*.

## 2. Hard Compliance & Data Licensing Rules (NON-NEGOTIABLE)
1. **NEVER commit or bundle official GRID raw files or GRID-derived extracts into this repository.**
   - Official GRID data lives externally at `STL_DATA_DIR` (default: `../stl-hackathon-2026-grid-starter`).
   - `scripts/ingest_grid.py` writes locally aggregated scouting JSON strictly to `.local-grid-cache/scouting.json` (gitignored).
   - The public web app defaults to a 100% original, realistic benchmark dataset (`src/data/demoDataset.ts`) so judges can evaluate immediately with zero setup, while automatically surfacing **Live Local GRID Mode** whenever `.local-grid-cache/scouting.json` exists locally via `/api/scouting`.
2. **Riot Games Developer Policy**:
   - Champion icons load via public Riot Data Dragon CDN (`https://ddragon.leagueoflegends.com/cdn/{version}/img/champion/{key}.png`) with clean geometric SVG initials fallback if offline.
   - Always keep the Riot legal disclaimer in the application footer.

## 3. Architecture & Stack Constraints
- **Framework**: Next.js (App Router) + React + TypeScript (strict mode) + Tailwind CSS + Recharts + Lucide React.
- **Core Domain Engine (`src/lib/draft/`)**: Pure, deterministic, side-effect-free TypeScript modules with 100% unit-test coverage via Vitest:
  - `types.ts`: Strict TypeScript interfaces for Fearless Draft state, Series history, Team/Player scouting profiles, Macro metrics, Recommendations, and Winrate breakdown.
  - `fearlessEngine.ts`: Full 20-step competitive Bo3/Bo5 draft state machine (`BAN1(6) -> PICK1(6) -> BAN2(4) -> PICK2(4)`), cross-game Fearless champion lock tracking (both teams' prior picks locked in subsequent games), role coverage & pool-attrition calculation.
  - `winrateEngine.ts`: Real-time draft winrate prediction (base team/side strength + player mastery + composition synergy + counter matchup + early/mid/late scaling curve + Fearless fatigue adjustment), producing live `blueWinProb` and per-candidate `winrateDelta`.
  - `copilotEngine.ts`: Top-3 recommended Pick / Target Ban generator with concise, coach-grade English tactical rationale and sample-backed "How to Win" counter-insights.
- **Data Layer (`src/data/` & `src/app/api/scouting/`)**:
  - `src/data/champions.ts`: Comprehensive pro-meta LoL champion roster (~55 meta champions across Top/Jungle/Mid/Bot/Support) with roles, damage profiles (AD/AP/Mixed), comp tags (Engage, Poke, Scaling, Pick, Protect, Split), power spikes (Early/Mid/Late), Data Dragon keys, and matchup/synergy affinities.
  - `src/data/demoDataset.ts`: Rich, authentic pro-level scouting profiles for **Cloud9 Kia** plus 4 marquee opponents (**FlyQuest**, **Team Liquid**, **T1**, **Gen.G**), including blue/red winrates, first-pick priorities, Fearless Game 1 vs Game 3–5 strategy shifts, minute-by-minute gold diff curves, objective chronologies (Voidgrubs, Drakes, Herald, Baron), jungle pathing tendencies, and a pre-staged **Bo5 Game 4 High-Pressure Fearless Draft** scenario.
  - `src/app/api/scouting/route.ts`: Serves active dataset; safely checks `.local-grid-cache/scouting.json` on disk and exposes `mode: 'grid-local' | 'demo'`.

## 4. Visual Design System (Cloud9 Broadcast Tactical Dark)
- **Palette (CSS Variables in `globals.css`)**:
  - Canvas `#060A11`, Surface `#0C1320`, Elevated `#131E31`, Border `#1F304D`
  - Cloud9 Glacier Blue Primary `#00AEEF` (Blue Side & Primary Actions)
  - Crimson Opponent Accent `#EF4444` (Red Side & Target Bans)
  - Gold Objective / Alert Accent `#F59E0B` (Fearless Lock & Macro Windows)
  - Emerald Advantage `#10B981`
- **Typography**: `Space Grotesk` / `Fira Sans` for UI headings & body, `Fira Code` with `font-variant-numeric: tabular-nums` for winrates, gold differentials, timers, and sample sizes.
- **Anti-Template Rules**: No purple-blue generic neon gradients, no emoji icons (use `lucide-react`), visible `focus-visible` rings, `prefers-reduced-motion` support, responsive at `1440px` and `390px`, and clean `@media print` stylesheet for the Pre-Match Coach Brief PDF export.

## 5. Verification Commands (Must Pass with Exit Code 0)
- `npm run test` (Vitest unit suite covering Fearless state machine, winrate engine, copilot engine, and demo dataset integrity)
- `npm run typecheck` (`tsc --noEmit`)
- `npm run build` (Next.js production build)
