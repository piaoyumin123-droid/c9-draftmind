# C9 DraftMind — Requirements Specification (EARS)

## 1. Product Goal
Build **C9 DraftMind**, a competitive League of Legends Macro Scouting & Fearless Draft Management Platform for Cloud9 coaching staff (Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 — Category 2).

## 2. Functional Requirements

- **[R1.1] Dual-Mode Compliant Data Architecture**:
  The system SHALL operate zero-config out of the box using an original pro-benchmark dataset (`demo` mode) and SHALL automatically detect and allow switching to locally ingested official GRID match statistics (`.local-grid-cache/scouting.json`) produced by `scripts/ingest_grid.py` without ever committing GRID files to Git.
- **[R1.2] Fearless Draft Bo3/Bo5 State Machine**:
  WHEN a coach progresses through a 20-step competitive draft (Ban 1–6 → Pick 1–6 → Ban 7–10 → Pick 7–10) across Games 1–5 of a Bo3/Bo5 series, the system SHALL enforce Fearless Draft locks so champions picked by either team in previous games cannot be selected again, while tracking undo, side swap, game advancement, and reset.
- **[R1.3] One-Click High-Pressure Bo5 Demo**:
  WHEN a judge clicks "Simulate Bo5 Fearless Draft", the system SHALL immediately stage a realistic Cloud9 Kia vs opponent Game 4 scenario with 30 locked champions from Games 1–3 and an active mid-draft decision point so judges experience Fearless pool pressure within 3 seconds.
- **[R1.4] Live Draft Winrate Impact & AI Draft Copilot**:
  WHILE a draft is in progress, the system SHALL continuously recalculate predicted Blue vs Red win probability, render a live winrate impact bar and Early/Mid/Late + Synergy radar profile, and surface Top-3 recommended Picks or Target Bans with numeric `winrateDelta` (e.g., `+4.2%`) and concise English coaching rationale.
- **[R1.5] Opponent Macro Scouting Dashboard**:
  WHEN a coach selects an opponent team (FlyQuest, Team Liquid, T1, Gen.G, or any locally ingested GRID team), the system SHALL display Blue/Red side winrate splits, First-Pick priorities, Fearless Game 1 vs Game 3–5 strategy shifts, minute-by-minute gold differential curves, objective control timelines (Voidgrubs, Drakes, Herald, Baron), jungle pathing tendencies, and evidence-backed "How to Win" anti-strat cards with sample size `n`.
- **[R1.6] Fearless Pool Attrition Matrix**:
  THE system SHALL visualize remaining viable champion depth across all 5 roles (Top, Jungle, Mid, Bot, Support) for both Cloud9 Kia and the opponent, highlighting pool-cliff pinch opportunities as a Bo5 progresses.
- **[R1.7] Pre-Match Coaching Brief Export**:
  WHEN a coach opens the Pre-Match Brief view and clicks "Print / Export PDF", the system SHALL render a clean, high-contrast printable coaching strategy card summarizing opponent macro habits, priority bans, Fearless pivot plans, and win conditions.

## 3. Non-Functional & Compliance Requirements

- **[R2.1] JetBrains Workflow & Evidence**:
  Core multi-file engine implementation, unit tests, and read-only cross-review SHALL be executed using JetBrains Junie CLI via `coder_router.py`, retaining `.junie/guidelines.md` and documenting real workflow telemetry in `AI_SHOWCASE.md`.
- **[R2.2] Quality & Responsive Floor**:
  The application SHALL pass `tsc --noEmit`, Vitest unit tests, and `next build` with Exit Code 0, render cleanly at `1440×900` and `390×844` with zero console errors, use Riot Data Dragon with graceful SVG fallbacks, and display Riot legal disclaimer text.
