# C9 DraftMind — System & Visual Design

## 1. Architecture Overview

```text
External (Never Committed)                  Project Repo (MIT Open Source)
┌──────────────────────────────┐            ┌──────────────────────────────────────────────┐
│ $STL_DATA_DIR                │            │ scripts/ingest_grid.py (Streaming zstd ETL)  │
│  ├─ meta/*.csv               │──(local)──▶│   └─▶ .local-grid-cache/scouting.json (ign.) │
│  └─ lol/events_*.jsonl.zst   │            └───────────────────────┬──────────────────────┘
└──────────────────────────────┘                                    │ optional local read
                                                                    ▼
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Next.js App Router (TypeScript + Tailwind CSS + Recharts + Lucide)                       │
│  ├─ /api/scouting        → Serves local GRID cache if present, else Demo Benchmark       │
│  ├─ src/lib/draft/       → Pure deterministic Fearless + Winrate + Copilot Engines       │
│  ├─ src/data/            → 55 Pro-Meta Champions + 5 Pro Teams (C9 Kia + 4 Opponents)    │
│  └─ src/components/      → 4 Cohesive Coaching Views + Native <dialog> GRID Modal        │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

## 2. Visual Identity & Tokens (Cloud9 Tactical Broadcast Dark)
- **Canvas**: `#060A11` | **Surface**: `#0C1320` | **Elevated**: `#131E31` | **Border**: `#1F304D`
- **Primary (C9 Glacier Blue)**: `#00AEEF` | **Red Side Accent**: `#EF4444` | **Fearless Lock Gold**: `#F59E0B` | **Positive Delta**: `#10B981`
- **Typography**: `Space Grotesk` (Display/Headers) + `Inter` / `Fira Sans` (Body) + `Fira Code` (`tabular-nums` for winrates, gold diffs, sample sizes).
- **Layout**:
  - Top Broadcast Header: Brand lockup, Data Source Pill (`Pro Demo Dataset` / `Local GRID Live`), Opponent Selector, One-Click `Simulate Bo5 Fearless Draft` CTA, GRID Setup Modal trigger.
  - Sticky View Switcher (4 tabs): `Fearless Draft Room` | `Macro Scouting` | `Pool Attrition` | `Coach Brief`.
  - Draft Room: Top Live Winrate Impact Bar → 3-column tactical stage (Blue Side Slots | Champion Pool & Fearless Lock Matrix | Red Side Slots & AI Copilot Drawer).
- **Print Mode**: Dedicated `@media print` stylesheet turns the Coach Brief into a crisp light-paper A4/Letter strategy sheet with zero dark-ink waste.
