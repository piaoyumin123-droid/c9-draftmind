# Bonus Prize Entry — Best AI-Powered Workflow Story

## The pairing

The intended workflow paired **Antigravity** for architecture and verification with **JetBrains Junie CLI** for headless, multi-file implementation guided by [`.junie/guidelines.md`](.junie/guidelines.md). The goal was to ship a useful draft and scouting workspace without allowing an AI-assisted implementation to blur data-license boundaries or silently turn invented benchmark statistics into real scouting claims.

The repository records that division as a plan in [`specs/c9-draftmind/tasks.md`](specs/c9-draftmind/tasks.md); commit `3a811a2` also attributes the core engines and API to Junie. The available git history is not a transcript of the agent sessions, so it cannot independently establish every prompt, invocation, or verification result below.

## Four engineering moments

### 1. Guardrails before implementation

Commit `9eaeb3e` added the Junie guidelines and specifications before the core implementation in `3a811a2`. The guidelines require external GRID storage, a gitignored local aggregate, a fictional public benchmark, Riot Data Dragon icons with an offline fallback, and the Riot disclaimer. This made licensing and product boundaries part of the implementation brief rather than a cleanup task after data had already entered the repository.

### 2. Smaller, bounded implementation slices

The submission's reported workflow hit a **180-second timeout** on a monolithic eight-file prompt, then split work into focused two- or three-file slices with explicit timeouts. That is a useful operational lesson: bounded requests make handoffs and review more manageable. **Evidence limit:** the reachable git history does not record the timeout, prompts, retries, or their timings, so these details are reported workflow context rather than independently verified git facts.

### 3. Casing and role inference needed more than a happy path

Commit `9049a0c` corrected benchmark references from `KaiSa` and `LeBlanc` to the Data Dragon keys `Kaisa` and `Leblanc`. Later, `7a6b2cc` changed local GRID role assignment to use weighted champion-role votes instead of trusting roster order; `src/app/api/scouting/route.test.ts` exercises conflicting votes and fallback roles. The submission reports Vitest and visual Playwright inspection as part of catching these issues, including a **21/21 passing** run. The current committed suite contains 21 Vitest cases, but no committed run output or Playwright record establishes that reported result or how either bug was discovered.

### 4. A final audit pass across UI and API

The submission reports a single Junie polish pass addressing **five** accessibility and API edge-case findings and a Playwright check with **zero console errors at 1440px and 390px**. The verifiable artifact is commit `7a6b2cc` (`fix(audit)`): it adds `route.test.ts` with five API test cases for role assignment, macro fallbacks, and invalid cache data; it also adds accessibility labels and roles, a favicon, and user-facing draft error handling. The commit does not enumerate five audit findings, identify the implementing agent, or preserve browser-console results, so those reported outcomes should not be read as independently verified measurements.

## What this workflow demonstrates

The durable artifacts are the early policy file, narrowly separated deterministic engines and UI, regression cases for concrete edge cases, and a commit history that makes changes reviewable. The benchmark remains explicitly fictional, and local GRID data stays outside version control. The repository's [`verify.md`](specs/c9-draftmind/verify.md) remains pending; reproducible current checks are `npm run test`, `npm run typecheck`, and `npm run build` rather than an implied historical verification record.