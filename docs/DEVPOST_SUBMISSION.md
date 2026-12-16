# C9 DraftMind

**Category:** Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 — Category 2

## Tagline

Scout the opponent, navigate Fearless Draft, and turn decisions into a coach-ready brief.

## Inspiration

Fearless Draft makes a series a moving target: champions picked in earlier games are no longer available, and a team's comfort pool can narrow as the series progresses. We wanted a coaching workspace that connects that pressure to opponent tendencies and a practical match plan.

## What it does

C9 DraftMind brings four coaching views together:

- **Fearless Draft Room:** Run a 20-step Bo3 or Bo5 pick-and-ban flow, carry previous-game picks from both teams as locks, undo decisions, swap sides, or load a pre-staged Bo5 Game 4.
- **Draft intelligence:** Explore live heuristic win probabilities and candidate deltas. A deterministic copilot ranks up to three picks or target bans with tactical explanations. These estimates are decision support, not calibrated predictions.
- **Macro Scouting:** Compare side performance, pick and ban priorities, early versus deep-series tendencies, gold curves, objectives, jungle pathing, and How to Win insights.
- **Pool Attrition and Coach Brief:** Inspect remaining comfort pools and potential role pinches, then bring scouting and draft context into a print-friendly brief for browser PDF export.

The zero-setup benchmark covers Cloud9 Kia, FlyQuest, Team Liquid, T1, and Gen.G. Its rosters, statistics, and observations are fictional, not real player performance.

## How we built it

We built a Next.js, React, and TypeScript workspace around separate Fearless, winrate, and copilot engines. The winrate model combines team and side strength, player mastery, composition, matchups, and Fearless pool pressure; the copilot uses that draft context to explain candidate choices.

The dual-mode `/api/scouting` endpoint serves the original benchmark by default. An ingestion script can aggregate an authorized external GRID dataset into a gitignored local cache; missing or invalid caches fall back to demo mode. Local GRID profiles may also contain demo-derived or generated fallback values where source fields are missing, so they are not entirely observed telemetry.

## JetBrains Tools Used

We used **JetBrains Junie CLI** with repository guidelines defining architecture, licensing guardrails, design constraints, and verification commands. The documented workflow paired Junie for headless implementation with Antigravity for architecture and verification; the available history does not independently establish every reported prompt or verification result.

## Challenges

The project had to make cross-game champion locks and shrinking role pools understandable while keeping a responsive draft model explainable. It also had to respect GRID licensing and avoid presenting fictional benchmark data or local fallback values as observed player performance. Data Dragon key casing and local GRID role inference were concrete implementation issues documented in the project history.

## Accomplishments

We brought draft simulation, scouting, pool pressure, and a printable brief into one workflow. The app can be explored without access to GRID, while an authorized local dataset can be ingested without committing raw files or derived extracts. Regression cases cover concrete local API edge cases.

## What we learned

Explicit data boundaries and an honestly labeled benchmark matter as much as the interface. Deterministic, explainable recommendations are useful for exploring decisions, but their probabilities should not be mistaken for calibrated forecasts. Smaller implementation slices and reviewable changes also make an AI-assisted workflow easier to manage.

## What's next

Future work could improve model calibration and evaluation against appropriately licensed data, deepen scouting coverage, and incorporate feedback from coaches on the draft and briefing workflows.

## Built With

Next.js, React, TypeScript, Tailwind CSS, Recharts, Lucide React, Vitest, Python, JetBrains Junie CLI, GRID, Riot Data Dragon

## Bonus Prize: Best AI-Powered Workflow Story

Our story is about using AI assistance with explicit guardrails: a repository policy file preceded the core implementation, while bounded implementation slices and targeted regression cases supported review. The evidence includes commits for the guidelines, core engines and API, and later fixes; reported timeout and browser-verification details are clearly distinguished from what the git history can prove. Read the full story and evidence limits in `AI_SHOWCASE.md` in the project repository.