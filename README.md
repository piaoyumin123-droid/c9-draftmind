# C9 DraftMind — Cloud9 League of Legends Macro Scouting & Fearless Draft Copilot

🚀 **[Live Demo (Vercel)](https://c9-draftmind.vercel.app/)** · 🎬 **[Demo Video (YouTube)](https://youtu.be/y9WybI1WBvE)** · 📖 **[AI Workflow Story](AI_SHOWCASE.md)**

> **中文简介**：Cloud9 × JetBrains 2026 黑客松参赛作品——英雄联盟职业战队宏观情报分析与「无畏征召（Fearless Draft）」BP 决策辅助工作台（Next.js + Python）。

**Category 2 submission** for the Cloud9 × JetBrains: Sky's The Limit Hackathon 2026.

A coaching workspace for exploring opponent tendencies, managing a Fearless series, and turning draft decisions into a printable match brief.

**Quick links:** [Live Demo (Vercel)](https://c9-draftmind.vercel.app/) · [Demo Video (YouTube)](https://youtu.be/y9WybI1WBvE) · [Bonus AI Workflow Story](AI_SHOWCASE.md)

## Screenshots

| Fearless Draft Room (Bo5 Game 4) | Opponent Macro Scouting |
| :---: | :---: |
| ![Fearless Draft Room](docs/screenshots/demo-draft-bo5.png) | ![Macro Scouting](docs/screenshots/demo-scouting.png) |

| Pool Attrition Matrix | Pre-Match Coach Brief |
| :---: | :---: |
| ![Pool Attrition](docs/screenshots/demo-attrition.png) | ![Coach Brief](docs/screenshots/demo-brief.png) |

## Architecture

```mermaid
flowchart LR
    GRID[External GRID dataset] --> ETL[scripts/ingest_grid.py]
    ETL --> CACHE[".local-grid-cache/scouting.json<br/>(gitignored)"]
    CACHE --> API["Next.js /api/scouting<br/>Dual-Mode"]
    DEMO["Zero-config fictional<br/>Demo Benchmark"] --> API
    API --> ENGINES["Fearless · Winrate · Copilot<br/>TypeScript engines"]
    API --> VIEWS
    ENGINES --> VIEWS["Four coaching views<br/>Draft Room · Macro Scouting<br/>Pool Attrition · Coach Brief"]
```

The app starts with the original demo benchmark and requests local GRID data when available; invalid or missing caches fall back to demo mode. Demo rosters, statistics, and observations are fictional, not real player performance. Local GRID profiles can also contain demo-derived or generated fallback values where source fields are missing; they should not be treated as entirely observed telemetry.

## Core features

- **Fearless Draft Room:** 20-step pick/ban flow for Bo3 and Bo5, previous-game champion locks across both teams, undo, side swapping, and a pre-staged Bo5 Game 4 simulation.
- **Draft intelligence:** deterministic, heuristic win probability and candidate deltas based on team/side strength, player mastery, composition, matchups, and Fearless pool pressure. The copilot ranks up to three picks or target bans with tactical explanations; these estimates are decision support, not calibrated predictions.
- **Macro Scouting:** compare side performance, pick and ban priorities, early- versus deep-series tendencies, gold curves, objective control, jungle pathing, and “How to Win” insights.
- **Pool Attrition:** inspect locked and remaining champion pools by role and highlight potential pinches.
- **Coach Brief:** combine scouting and draft context in a print-friendly briefing; use the browser's Print / Export PDF action.
- **Dual-mode data:** explore Cloud9 Kia, FlyQuest, Team Liquid, T1, and Gen.G with the fictional benchmark, or ingest an authorized external GRID dataset locally.

## JetBrains tooling

The project uses **JetBrains Junie CLI** alongside the repository's [`.junie/guidelines.md`](.junie/guidelines.md), which captures the product architecture, licensing guardrails, design constraints, and verification commands. See [AI_SHOWCASE.md](AI_SHOWCASE.md) for the workflow and the limits of the available evidence.

## Quick Start

With Node.js and npm installed, run from the repository root:

```sh
npm install
npm run dev
npm run test
```

Open <http://localhost:3000>. The benchmark requires no GRID setup. For additional checks, use `npm run typecheck` and `npm run build`.

## 10-Second Local GRID Activation

Once an authorized dataset is already available, activation is one command; actual ingestion time depends on the data and machine. Python 3.10+ is required.

1. Keep the GRID starter **outside this repository**, by default at `../stl-hackathon-2026-grid-starter`, with `meta/games.csv` and `meta/rosters.csv` present. Alternatively, set `STL_DATA_DIR` to its location. The [official starter](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter) can be cloned separately.
2. From this repository root, run:

   ```sh
   npm run ingest:grid
   ```

3. Reload the app, or open **GRID Data**, select **Re-check**, then **Activate GRID Live**. A usable local profile set must include Cloud9 and an opponent to populate the coaching views; switch back to demo otherwise.

Event-stream enrichment is optional: it requires local `lol/events_*_grid.jsonl.zst` files and either Python's `compression.zstd` or the `zstandard` package. Without them, the script can still aggregate the metadata CSVs. Never commit the external data or generated cache.

## License & compliance

- Project code is available under the [MIT License](LICENSE); that license does **not** grant rights to redistribute GRID data. Keep official raw files external and GRID-derived extracts in the gitignored local cache.
- Champion portraits use Riot's public Data Dragon CDN with an initials fallback when images cannot load.
- C9 DraftMind isn’t endorsed by Riot Games and doesn’t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.