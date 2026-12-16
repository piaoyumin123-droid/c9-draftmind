# C9 DraftMind — Demo Video Script

**Length:** 2:45  
**Setup:** Run the app with the default fictional benchmark and select FlyQuest as the opponent. Keep the browser print dialog available; an authorized local GRID dataset is optional.

## 0:00–0:15 — Hook

**On screen:** Click **Simulate Bo5 Fearless Draft**. Show **GAME 4 / 5** and the **FEARLESS LOCKED POOL** count of 30.

**Voiceover:** “It's Game 4 of a best-of-five. Thirty champions are already locked. C9 DraftMind gives coaches a shared view of what's left, what matters, and how to respond.”

## 0:15–1:05 — Live Fearless Draft

**On screen:** In **Fearless Draft Room**, point to the current draft step, locked pool, and live win probability. In **Search champions**, type `Jinx` and click the available **Jinx** card; show the updated draft and win probability. Click **Undo**. Scroll to the Draft Copilot recommendations and the six-axis radar.

**Voiceover:** “The draft follows the 20-step pick-and-ban flow, carrying both teams' previous picks forward as Fearless locks. Make a selection and the live estimate responds; undo lets us explore another line. The Draft Copilot ranks up to three picks or target bans, with tactical explanations and candidate deltas. Behind it is a deterministic heuristic model using team and side strength, player mastery, composition, matchups, and pool pressure. The six-axis radar helps compare the compositions visually. These numbers support decisions; they're not calibrated predictions.”

## 1:05–1:45 — Macro Scouting

**On screen:** Click **Macro Scouting**. Show **SIDE DELTA**, **FEARLESS SHIFT**, and **Gold differential by minute**; scroll through objective control, jungle pathing, and the **How to Win** insights.

**Voiceover:** “Before draft, Macro Scouting compares the teams' side splits and how their results shift from early to deeper series games. The gold curve puts their trajectories side by side, while objective control and jungle pathing add context. How to Win turns the scouting profile into concise tactical ideas. This benchmark is fictional: the rosters, statistics, and observations are not real player performance.”

## 1:45–2:15 — Pool Attrition and Coach Brief

**On screen:** Click **Pool Attrition**; point to the locked count and a **Pinch Alert**. Click **Coach Brief**, then **Print / Export PDF**; show the browser print preview and select the browser's PDF destination if available.

**Voiceover:** “Pool Attrition shows each role's locked and remaining comfort picks, highlighting potential pinch points. The Coach Brief brings scouting and draft context together in a print-friendly sheet. Coaches can print it or use the browser's PDF export.”

## 2:15–2:45 — GRID Connector and Junie workflow

**On screen:** Click **GRID Data**. Show the data-mode controls. If an authorized dataset has already been ingested, click **Re-check**, then **Activate GRID Live**; otherwise leave the benchmark active. Open `.junie/guidelines.md`, then `AI_SHOWCASE.md` and show its implementation-slices section.

**Voiceover:** “The app works immediately with its original demo benchmark. Authorized GRID data stays outside the repository; local ingestion writes a gitignored aggregate, and missing or invalid caches fall back to demo. Local profiles can include fallback values, too. JetBrains Junie CLI used repository guidelines for licensing and architecture. The reported workflow split implementation into focused slices; our AI story documents the evidence and its limits.”