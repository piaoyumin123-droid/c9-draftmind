'use client';

import { Activity, Clock3, Compass, Crosshair, Flag, Shield, Swords, Target } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { champions } from '@/data/champions';
import type { TeamScoutingProfile } from '@/lib/draft/types';
import ChampionAvatar from './ChampionAvatar';

export interface MacroScoutingViewProps {
  c9Team: TeamScoutingProfile;
  opponent: TeamScoutingProfile;
}

const championMap = new Map(champions.map((champion) => [champion.id, champion]));
const panelClass = 'min-w-0 rounded-xl border border-[var(--c9-border)] bg-[var(--c9-surface)] p-4 sm:p-5';
const signed = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(1)}`;
const goldLabel = (value: number) => Math.abs(value) >= 1000 ? `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(value);

function ChampionList({ title, ids }: { title: string; ids: string[] }) {
  return (
    <div>
      <h5 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--c9-muted)]">{title}</h5>
      {ids.length ? (
        <div className="flex flex-wrap gap-2">
          {ids.map((id, index) => {
            const champion = championMap.get(id) ?? { name: id, ddragonKey: id };
            return (
              <span key={`${id}-${index}`} className="inline-flex min-w-0 items-center gap-2 rounded-md border border-[var(--c9-border)] bg-[var(--c9-canvas)] py-1 pl-1 pr-2 text-xs font-medium">
                <ChampionAvatar champion={champion} size="sm" />
                <span className="break-words">{champion.name}</span>
              </span>
            );
          })}
        </div>
      ) : <p className="text-xs text-[var(--c9-muted)]">No champion data available.</p>}
    </div>
  );
}

function StrategyCard({ team, isC9 }: { team: TeamScoutingProfile; isC9: boolean }) {
  return (
    <article className="min-w-0 rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)]/60 p-4">
      <div className="mb-4 flex items-center gap-2 border-b border-[var(--c9-border)] pb-3">
        <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${isC9 ? 'bg-[var(--c9-blue)]' : 'bg-[var(--c9-red)]'}`} />
        <h4 className="font-display text-sm font-bold">{team.name}</h4>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ChampionList title="First-pick priorities" ids={team.firstPickPriorities} />
        <ChampionList title="Priority bans" ids={team.priorityBans} />
        <ChampionList title="Games 1–2 champions" ids={team.fearlessG12Top} />
        <ChampionList title="Games 3–5 champions" ids={team.fearlessG35Top} />
      </div>
    </article>
  );
}

function PathingCard({ team, isC9 }: { team: TeamScoutingProfile; isC9: boolean }) {
  const { topSidePct, botSidePct, preferredFirstClear } = team.junglePathing;
  return (
    <article className="min-w-0 rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)]/60 p-4">
      <h4 className={`font-display text-sm font-bold ${isC9 ? 'text-[var(--c9-blue)]' : 'text-[var(--c9-red)]'}`}>{team.name}</h4>
      <div className="mt-3 flex justify-between gap-3 text-xs tabular-nums">
        <span>Top side <strong className="font-mono text-[var(--c9-gold)]">{topSidePct}%</strong></span>
        <span>Bot side <strong className="font-mono text-[var(--c9-blue)]">{botSidePct}%</strong></span>
      </div>
      <div className="mt-2 space-y-1" aria-hidden="true">
        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--c9-canvas)]">
          <div className="h-full bg-[var(--c9-gold)]" style={{ width: `${Math.max(0, Math.min(100, topSidePct))}%` }} />
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--c9-canvas)]">
          <div className="h-full bg-[var(--c9-blue)]" style={{ width: `${Math.max(0, Math.min(100, botSidePct))}%` }} />
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[var(--c9-muted)]"><span className="font-semibold text-[var(--c9-text)]">Preferred first clear:</span> {preferredFirstClear}</p>
    </article>
  );
}

export default function MacroScoutingView({ c9Team, opponent }: MacroScoutingViewProps) {
  const teams = [c9Team, opponent];
  const timeline = new Map<number, { minute: number; c9?: number; opponent?: number }>();
  c9Team.goldDiffCurve.forEach(({ minute, goldDiff }) => {
    timeline.set(minute, { ...timeline.get(minute), minute, c9: goldDiff });
  });
  opponent.goldDiffCurve.forEach(({ minute, goldDiff }) => {
    timeline.set(minute, { ...timeline.get(minute), minute, opponent: goldDiff });
  });
  const chartData = Array.from(timeline.values()).sort((a, b) => a.minute - b.minute);
  const objectives = [
    { label: 'Voidgrubs', key: 'voidgrubPct' },
    { label: 'First drake', key: 'firstDrakePct' },
    { label: 'Herald', key: 'heraldPct' },
    { label: 'Baron', key: 'baronPct' },
  ] as const;

  return (
    <section aria-label="Macro scouting comparison" className="space-y-5 text-[var(--c9-text)]">
      <header className={panelClass}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--c9-blue)]">
          <Activity className="h-4 w-4" aria-hidden="true" /> Scouting intelligence
        </div>
        <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">Macro Scouting <span className="text-[var(--c9-muted)]">/</span> {opponent.name}</h2>
        <p className="mt-1 text-sm text-[var(--c9-muted)]">Compare team tendencies, objective control and Fearless pivots before the series.</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold">
          <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[var(--c9-blue)]" />{c9Team.name}</span>
          <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[var(--c9-red)]" />{opponent.name}</span>
        </div>
      </header>

      <div className="grid gap-3 md:grid-cols-3">
        <article className={panelClass}>
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--c9-muted)]"><Flag className="h-4 w-4 text-[var(--c9-blue)]" aria-hidden="true" /> Side delta</h3>
          <p className="mt-1 text-xs text-[var(--c9-muted)]">Blue win rate minus red win rate</p>
          <div className="mt-4 space-y-3">
            {teams.map((team, index) => (
              <div key={index} className="flex flex-wrap items-end justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{team.name}</div>
                  <div className="text-xs text-[var(--c9-muted)]">Blue {team.blueWinrate}% / Red {team.redWinrate}%</div>
                </div>
                <div className={`font-mono text-lg font-bold tabular-nums ${index === 0 ? 'text-[var(--c9-blue)]' : 'text-[var(--c9-red)]'}`}>
                  {signed(team.blueWinrate - team.redWinrate)} <span className="text-xs">pp</span>
                </div>
              </div>
            ))}
          </div>
        </article>
        <article className={panelClass}>
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--c9-muted)]"><Swords className="h-4 w-4 text-[var(--c9-gold)]" aria-hidden="true" /> Fearless shift</h3>
          <p className="mt-1 text-xs text-[var(--c9-muted)]">G3–5 win rate minus G1–2</p>
          <div className="mt-4 space-y-3">
            {teams.map((team, index) => (
              <div key={index} className="flex flex-wrap items-end justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{team.name}</div>
                  <div className="text-xs text-[var(--c9-muted)]">G1–2 {team.fearlessEarlyWinrate}% / G3–5 {team.fearlessDeepWinrate}%</div>
                </div>
                <div className={`font-mono text-lg font-bold tabular-nums ${index === 0 ? 'text-[var(--c9-blue)]' : 'text-[var(--c9-red)]'}`}>
                  {signed(team.fearlessDeepWinrate - team.fearlessEarlyWinrate)} <span className="text-xs">pp</span>
                </div>
              </div>
            ))}
          </div>
        </article>
        <article className={panelClass}>
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--c9-muted)]"><Clock3 className="h-4 w-4 text-[var(--c9-emerald)]" aria-hidden="true" /> Average duration</h3>
          <p className="mt-1 text-xs text-[var(--c9-muted)]">Mean game length</p>
          <div className="mt-4 space-y-3">
            {teams.map((team, index) => (
              <div key={index} className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold">{team.name}</span>
                <span className={`font-mono text-lg font-bold tabular-nums ${index === 0 ? 'text-[var(--c9-blue)]' : 'text-[var(--c9-red)]'}`}>
                  {team.objectiveControl.avgGameDurationMin.toFixed(1)} <span className="text-xs">min</span>
                </span>
              </div>
            ))}
          </div>
        </article>
      </div>

      <article className={panelClass}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h3 className="font-display text-lg font-bold">Gold differential by minute</h3><p className="mt-1 text-xs text-[var(--c9-muted)]">Each team’s gold advantage over its own opponents</p></div>
          <span className="font-mono text-[11px] text-[var(--c9-muted)]">GOLD DIFF · MIN</span>
        </div>
        {chartData.length ? (
          <div className="mt-4 h-64 min-w-0 sm:h-80" role="img" aria-label={`Gold differential over time for ${c9Team.name} and ${opponent.name}`}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--c9-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="minute" type="number" domain={['dataMin', 'dataMax']} tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(value: number) => `${value}m`} />
                <YAxis width={48} domain={[(min: number) => Math.min(0, min), (max: number) => Math.max(0, max)]} tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={goldLabel} />
                <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="4 4" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0c1320', border: '1px solid #2c436b', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }}
                  labelStyle={{ color: '#94a3b8' }}
                  labelFormatter={(value) => `Minute ${value}`}
                  formatter={(value) => typeof value === 'number' ? `${value > 0 ? '+' : ''}${value.toLocaleString()} gold` : value}
                />
                <Line type="linear" dataKey="c9" name={c9Team.name} stroke="#00aeef" strokeWidth={2.5} dot={c9Team.goldDiffCurve.length === 1} connectNulls isAnimationActive={false} />
                <Line type="linear" dataKey="opponent" name={opponent.name} stroke="#ef4444" strokeWidth={2.5} dot={opponent.goldDiffCurve.length === 1} connectNulls isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : <p className="mt-5 text-sm text-[var(--c9-muted)]">No gold differential data available.</p>}
      </article>

      <div className="grid gap-5 xl:grid-cols-2">
        <article className={panelClass}>
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Target className="h-5 w-5 text-[var(--c9-gold)]" aria-hidden="true" /> Objective control</h3>
          <p className="mt-1 text-xs text-[var(--c9-muted)]">Control rate by objective</p>
          <div className="mt-4 space-y-4">
            {objectives.map(({ label, key }) => (
              <div key={key}>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-xs">
                  <span className="font-semibold">{label}</span>
                  <span className="font-mono tabular-nums">
                    <span className="text-[var(--c9-blue)]">{c9Team.objectiveControl[key]}%</span>
                    <span className="px-2 text-[var(--c9-muted)]">/</span>
                    <span className="text-[var(--c9-red)]">{opponent.objectiveControl[key]}%</span>
                  </span>
                </div>
                <div className="space-y-1" aria-hidden="true">
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--c9-elevated)]">
                    <div className="h-full rounded-full bg-[var(--c9-blue)]" style={{ width: `${Math.max(0, Math.min(100, c9Team.objectiveControl[key]))}%` }} />
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--c9-elevated)]">
                    <div className="h-full rounded-full bg-[var(--c9-red)]" style={{ width: `${Math.max(0, Math.min(100, opponent.objectiveControl[key]))}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </article>
        <article className={panelClass}>
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Compass className="h-5 w-5 text-[var(--c9-gold)]" aria-hidden="true" /> Jungle pathing</h3>
          <p className="mt-1 text-xs text-[var(--c9-muted)]">First-clear tendencies</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2"><PathingCard team={c9Team} isC9 /><PathingCard team={opponent} isC9={false} /></div>
        </article>
      </div>

      <article className={panelClass}>
        <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Shield className="h-5 w-5 text-[var(--c9-gold)]" aria-hidden="true" /> Fearless strategy</h3>
        <p className="mt-1 text-xs text-[var(--c9-muted)]">Priority picks and bans alongside early- and deep-series champion preferences.</p>
        <div className="mt-4 grid gap-3 xl:grid-cols-2"><StrategyCard team={c9Team} isC9 /><StrategyCard team={opponent} isC9={false} /></div>
      </article>

      <article className={panelClass}>
        <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Crosshair className="h-5 w-5 text-[var(--c9-blue)]" aria-hidden="true" /> How to win vs {opponent.name}</h3>
        <p className="mt-1 text-xs text-[var(--c9-muted)]">Sample-backed opponent scouting insights</p>
        {opponent.howToWin.length ? (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {opponent.howToWin.slice(0, 3).map((insight, index) => (
              <div key={`${insight.title}-${index}`} className="min-w-0 rounded-lg border border-[var(--c9-border)] bg-[var(--c9-elevated)]/60 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold">{insight.title}</h4>
                  <span className="shrink-0 rounded bg-[var(--c9-blue-dim)] px-2 py-1 font-mono text-[10px] font-semibold text-[var(--c9-blue)] tabular-nums">n={insight.sampleSize}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--c9-muted)]">{insight.description}</p>
              </div>
            ))}
          </div>
        ) : <p className="mt-4 text-sm text-[var(--c9-muted)]">No scouting insights available for this opponent.</p>}
      </article>
    </section>
  );
}