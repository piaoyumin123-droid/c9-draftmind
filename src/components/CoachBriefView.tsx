'use client';

import { FileText, Printer, Shield, Target, TrendingUp } from 'lucide-react';
import { champions } from '@/data/champions';
import { computePoolAttrition } from '@/lib/draft/fearlessEngine';
import type {
  Champion,
  CopilotRecommendation,
  DraftState,
  TeamScoutingProfile,
  WinrateEvaluation,
} from '@/lib/draft/types';
import ChampionAvatar from './ChampionAvatar';

export interface CoachBriefViewProps {
  c9Team: TeamScoutingProfile;
  opponent: TeamScoutingProfile;
  draftState: DraftState;
  evaluation: WinrateEvaluation;
  recommendations: CopilotRecommendation[];
  lockedChampions: Set<string>;
  activeMode: 'demo' | 'grid-local';
}

const championMap = new Map<string, Champion>(champions.map((c) => [c.id, c]));

export default function CoachBriefView({
  c9Team,
  opponent,
  draftState,
  evaluation,
  recommendations,
  lockedChampions,
  activeMode,
}: CoachBriefViewProps) {
  const opponentAttrition = computePoolAttrition(opponent, lockedChampions);
  const sideDelta = opponent.blueWinrate - opponent.redWinrate;
  const fearlessShift = opponent.fearlessDeepWinrate - opponent.fearlessEarlyWinrate;

  return (
    <section aria-label="Pre-match coaching brief" className="space-y-5">
      <div className="no-print flex flex-col justify-between gap-4 rounded-xl border border-[var(--c9-border)] bg-[var(--c9-surface)] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--c9-blue)]">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Coach Room Deliverable
          </div>
          <div className="mt-1 font-display text-xl font-bold text-[var(--c9-text)]">
            Pre-Match Scouting &amp; Fearless Draft Brief
          </div>
          <p className="mt-1 text-sm text-[var(--c9-muted)]">
            Structured one-page match preparation sheet optimized for clean PDF export and stage-side review.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[var(--c9-blue)] px-4 text-sm font-bold text-[var(--c9-canvas)] transition-colors hover:bg-[#50c9f5]"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print / Export PDF
        </button>
      </div>

      {/* Printable Strategy Sheet */}
      <article className="print-card space-y-6 rounded-xl border border-[var(--c9-border)] bg-[var(--c9-surface)] p-6 sm:p-8">
        <header className="flex flex-col justify-between gap-4 border-b border-[var(--c9-border)] pb-5 sm:flex-row sm:items-end">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--c9-blue)]">
              Cloud9 Coaching Staff · Confidential Prep Sheet
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold">
              {c9Team.name} vs {opponent.name}
            </h1>
            <p className="print-muted mt-1 text-xs text-[var(--c9-muted)]">
              Series Format: {draftState.format} · Active Stage: Game {draftState.gameNumber} (Step {draftState.currentStep}/20) · Data Source:{' '}
              {activeMode === 'grid-local' ? 'Official Local GRID Feed' : 'Pro Benchmark Dataset'}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--c9-border-strong)] bg-[var(--c9-elevated)] px-4 py-2 text-right tabular-nums print-card">
            <div className="print-muted text-[10px] uppercase tracking-wider text-[var(--c9-muted)]">
              Live Projected Edge
            </div>
            <div className="font-mono text-lg font-bold text-[var(--c9-blue)]">
              Blue {evaluation.blueWinProb.toFixed(1)}% / Red {evaluation.redWinProb.toFixed(1)}%
            </div>
          </div>
        </header>

        {/* Executive Macro Snapshot */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 tabular-nums">
          <div className="print-card rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)] p-4">
            <div className="print-muted text-xs text-[var(--c9-muted)]">Opponent Side Bias</div>
            <div className="mt-1 font-mono text-xl font-bold">
              Blue {opponent.blueWinrate}% / Red {opponent.redWinrate}%
            </div>
            <div className="print-muted mt-1 text-xs text-[var(--c9-muted)]">
              {sideDelta >= 0
                ? `Prefers Blue first-pick (+${sideDelta.toFixed(1)} pp)`
                : `Prefers Red counter-pick (${Math.abs(sideDelta).toFixed(1)} pp edge)`}
            </div>
          </div>

          <div className="print-card rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)] p-4">
            <div className="print-muted text-xs text-[var(--c9-muted)]">Fearless Series Resilience</div>
            <div className="mt-1 font-mono text-xl font-bold">
              G1–2 {opponent.fearlessEarlyWinrate}% → G3–5 {opponent.fearlessDeepWinrate}%
            </div>
            <div className="print-muted mt-1 text-xs text-[var(--c9-muted)]">
              Deep series delta: {fearlessShift >= 0 ? `+${fearlessShift.toFixed(1)}` : fearlessShift.toFixed(1)} pp ({lockedChampions.size} champs locked)
            </div>
          </div>

          <div className="print-card rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)] p-4">
            <div className="print-muted text-xs text-[var(--c9-muted)]">Early Jungle &amp; Objectives</div>
            <div className="mt-1 font-mono text-xl font-bold">
              Top {opponent.junglePathing.topSidePct}% / Bot {opponent.junglePathing.botSidePct}%
            </div>
            <div className="print-muted mt-1 text-xs text-[var(--c9-muted)]">
              Voidgrubs {opponent.objectiveControl.voidgrubPct}% · 1st Drake {opponent.objectiveControl.firstDrakePct}%
            </div>
          </div>
        </div>

        {/* How to Win & Anti-Strat Plan */}
        <div>
          <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold">
            <Target className="h-4 w-4 text-[var(--c9-blue)]" aria-hidden="true" />
            Data-Backed &ldquo;How to Win&rdquo; Gameplan
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {opponent.howToWin.map((insight, index) => (
              <div
                key={`${insight.title}-${index}`}
                className="print-card rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">{insight.title}</h3>
                  <span className="rounded bg-[var(--c9-blue-dim)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--c9-blue)] tabular-nums">
                    n={insight.sampleSize}
                  </span>
                </div>
                <p className="print-muted mt-2 text-xs leading-relaxed text-[var(--c9-muted)]">
                  {insight.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Bans & Immediate Copilot Calls */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="print-card rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)] p-4">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider">
              <Shield className="h-4 w-4 text-[var(--c9-red)]" aria-hidden="true" />
              Opponent Priority Denials &amp; Fearless Pivots
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <div className="print-muted mb-1.5 font-semibold text-[var(--c9-muted)]">
                  Phase-1 Priority Bans
                </div>
                <div className="flex flex-wrap gap-2">
                  {opponent.priorityBans.map((id) => {
                    const champ = championMap.get(id) ?? { name: id, ddragonKey: id };
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1.5 rounded border border-[var(--c9-border-strong)] bg-[var(--c9-canvas)] px-2 py-1 font-medium"
                      >
                        <ChampionAvatar champion={champ} size="sm" />
                        {champ.name}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="print-muted mb-1.5 font-semibold text-[var(--c9-muted)]">
                  Expected Game 3–5 Fearless Pivots
                </div>
                <div className="flex flex-wrap gap-2">
                  {opponent.fearlessG35Top.map((id) => {
                    const champ = championMap.get(id) ?? { name: id, ddragonKey: id };
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1.5 rounded border border-[var(--c9-border-strong)] bg-[var(--c9-canvas)] px-2 py-1 font-medium"
                      >
                        <ChampionAvatar champion={champ} size="sm" />
                        {champ.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="print-card rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)] p-4">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider">
              <TrendingUp className="h-4 w-4 text-[var(--c9-emerald)]" aria-hidden="true" />
              Active Draft Copilot Top Calls (Step {Math.min(draftState.currentStep + 1, 20)}/20)
            </h2>
            {recommendations.length === 0 ? (
              <p className="print-muted text-xs text-[var(--c9-muted)]">
                Current game draft is complete. Advance to the next Fearless game to generate fresh recommendations.
              </p>
            ) : (
              <ul className="space-y-2.5 text-xs">
                {recommendations.map((rec, index) => {
                  const champ = championMap.get(rec.championId);
                  return (
                    <li
                      key={rec.championId}
                      className="flex items-start justify-between gap-3 border-b border-[var(--c9-border)] pb-2 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 font-mono text-[11px] font-bold text-[var(--c9-blue)]">
                          #{index + 1}
                        </span>
                        <div>
                          <div className="font-semibold">
                            {rec.actionType.toUpperCase()} {champ?.name ?? rec.championId}{' '}
                            <span className="print-muted font-normal text-[var(--c9-muted)]">
                              ({rec.targetRole})
                            </span>
                          </div>
                          <p className="print-muted mt-0.5 text-[11px] text-[var(--c9-muted)]">
                            {rec.rationale}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded bg-[var(--c9-emerald)]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--c9-emerald)] tabular-nums">
                        {rec.winrateDelta >= 0 ? `+${rec.winrateDelta.toFixed(1)}` : rec.winrateDelta.toFixed(1)}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Role Depth Summary Table */}
        <div>
          <h2 className="mb-2.5 font-display text-sm font-bold uppercase tracking-wider">
            Opponent Remaining Pool Snapshot ({opponent.name})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[var(--c9-border)] text-[var(--c9-muted)]">
                  <th className="py-2 pr-4 font-semibold">Role</th>
                  <th className="py-2 pr-4 font-semibold">Player</th>
                  <th className="py-2 pr-4 font-semibold">Remaining / Total</th>
                  <th className="py-2 font-semibold">Available Comfort Picks</th>
                </tr>
              </thead>
              <tbody>
                {opponentAttrition.map((row) => {
                  const player = opponent.players.find((p) => p.role === row.role);
                  return (
                    <tr key={row.role} className="border-b border-[var(--c9-border)]/50">
                      <td className="py-2 pr-4 font-semibold">{row.role}</td>
                      <td className="py-2 pr-4">{player?.name ?? '—'}</td>
                      <td className="py-2 pr-4 font-mono">
                        {row.remaining} / {row.total}
                      </td>
                      <td className="print-muted py-2 text-[var(--c9-muted)]">
                        {row.availableChampions
                          .map((id) => championMap.get(id)?.name ?? id)
                          .join(', ') || 'Exhausted'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </article>
    </section>
  );
}
