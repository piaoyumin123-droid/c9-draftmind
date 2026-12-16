# C9 DraftMind — Atomic Execution Tasks

- [ ] **T1.1** Inspect GRID official schema (`lol/series.csv`, `meta/*.csv`, sample `.jsonl.zst`) via external sparse clone & implement `scripts/ingest_grid.py` + `scripts/test_ingest_grid.py`
  - **Files**: `scripts/ingest_grid.py`, `scripts/test_ingest_grid.py`
  - **Verify**: Real parse against external GRID dataset -> `.local-grid-cache/scouting.json` valid & `git status` confirms 0 GRID files tracked
- [ ] **T2.1** Scaffold Next.js 15 + React 19 + TypeScript + Tailwind v4 + Recharts + Lucide + Vitest project
  - **Files**: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`
  - **Verify**: `npm run typecheck` Exit Code 0
- [ ] **T2.2** Dispatch JetBrains Junie (`coder_router.py`) to build core pure domain engines & datasets (`src/lib/draft/*`, `src/data/*`, `src/app/api/scouting/route.ts`) + comprehensive Vitest unit tests
  - **Files**: `src/lib/draft/types.ts`, `src/lib/draft/fearlessEngine.ts`, `src/lib/draft/winrateEngine.ts`, `src/lib/draft/copilotEngine.ts`, `src/data/champions.ts`, `src/data/demoDataset.ts`, `src/app/api/scouting/route.ts`, `src/lib/draft/__tests__/*.test.ts`
  - **Verify**: `npm run test` & `npm run typecheck` Exit Code 0 + Antigravity `git diff` review
- [ ] **T3.1** Dispatch JetBrains Junie (`coder_router.py`) to implement Broadcast-Grade UI components (Header, Live Winrate Bar, Fearless Draft Room, AI Copilot + Radar, Macro Scouting Charts, Pool Attrition Matrix, Printable Coach Brief, GRID Connector Dialog)
  - **Files**: `src/components/**/*.tsx`, `src/app/page.tsx`
  - **Verify**: `npm run typecheck && npm run build` Exit Code 0
- [ ] **T4.1** Run JetBrains Junie `--read-only` heterogeneous code review + fix findings + re-verify tests & build
  - **Verify**: `npm run test && npm run typecheck && npm run build` Exit Code 0
- [ ] **T4.2** Dual-viewport (`1440×900` & `390×844`) Playwright visual & interaction audit + console 0 errors + independent read-only `research` blind audit
  - **Verify**: Zero console errors, clean screenshots, verified compliance with GRID License & Riot policy
