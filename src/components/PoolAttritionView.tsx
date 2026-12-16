'use client';

import { AlertTriangle, CheckCircle2, LockKeyhole, ShieldAlert } from 'lucide-react';
import { champions } from '@/data/champions';
import { computePoolAttrition } from '@/lib/draft/fearlessEngine';
import type { Champion, Role, TeamScoutingProfile } from '@/lib/draft/types';
import ChampionAvatar from './ChampionAvatar';

export interface PoolAttritionViewProps {
  blueTeam: TeamScoutingProfile;
  redTeam: TeamScoutingProfile;
  lockedChampions: Set<string>;
  gameNumber: number;
}

const championMap = new Map<string, Champion>(champions.map((c) => [c.id, c]));
const ROLES: Role[] = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];

function TeamAttritionColumn({
  team,
  sideLabel,
  accentClass,
  lockedChampions,
}: {
  team: TeamScoutingProfile;
  sideLabel: string;
  accentClass: string;
  lockedChampions: Set<string>;
}) {
  const attrition = computePoolAttrition(team, lockedChampions);

  return (
    <div className="rounded-xl border border-[var(--c9-border)] bg-[var(--c9-surface)] p-5">
      <div className="mb-4 flex items-center justify-between border-b border-[var(--c9-border)] pb-3">
        <div>
          <span className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${accentClass}`}>
            {sideLabel}
          </span>
          <h3 className="font-display text-lg font-bold text-[var(--c9-text)]">{team.name}</h3>
        </div>
        <div className="text-right text-xs text-[var(--c9-muted)] tabular-nums">
          <div>
            Fearless G3–5 WR:{' '}
            <span className="font-semibold text-[var(--c9-text)]">{team.fearlessDeepWinrate}%</span>
          </div>
          <div>
            G1–2 WR:{' '}
            <span className="font-semibold text-[var(--c9-text)]">{team.fearlessEarlyWinrate}%</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {ROLES.map((role) => {
          const row = attrition.find((item) => item.role === role);
          const player = team.players.find((p) => p.role === role);
          const total = row?.total ?? 0;
          const remaining = row?.remaining ?? 0;
          const locked = row?.locked ?? 0;
          const ratio = total > 0 ? Math.round((remaining / total) * 100) : 0;
          const isPinchRisk = remaining <= 2;

          return (
            <div
              key={role}
              className={`rounded-lg border p-3.5 transition-colors ${
                isPinchRisk
                  ? 'border-[var(--c9-gold)]/60 bg-[var(--c9-gold-dim)]/30'
                  : 'border-[var(--c9-border)] bg-[var(--c9-elevated)]/70'
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[var(--c9-canvas)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--c9-muted)]">
                    {role}
                  </span>
                  <span className="text-sm font-semibold text-[var(--c9-text)]">
                    {player?.name ?? 'Starter'}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs tabular-nums">
                  {isPinchRisk ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--c9-gold)]/50 bg-[var(--c9-gold-dim)] px-2 py-0.5 font-semibold text-[var(--c9-gold)]">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      Pinch Alert ({remaining}/{total})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--c9-emerald)]/40 bg-[var(--c9-emerald)]/10 px-2 py-0.5 font-medium text-[var(--c9-emerald)]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Healthy ({remaining}/{total})
                    </span>
                  )}
                </div>
              </div>

              <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--c9-canvas)]">
                <div
                  className={`h-full transition-[width] duration-300 ${
                    isPinchRisk ? 'bg-[var(--c9-gold)]' : 'bg-[var(--c9-blue)]'
                  }`}
                  style={{ width: `${ratio}%` }}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {(player?.championPool ?? []).map((entry) => {
                  const champ = championMap.get(entry.championId) ?? { name: entry.championId, ddragonKey: entry.championId };
                  const isLocked = lockedChampions.has(entry.championId);
                  return (
                    <div
                      key={entry.championId}
                      className={`flex items-center gap-2 rounded-md border px-2 py-1 text-xs ${
                        isLocked
                          ? 'border-[var(--c9-gold)]/40 bg-[var(--c9-canvas)]/70 text-[var(--c9-muted)] line-through'
                          : 'border-[var(--c9-border-strong)] bg-[var(--c9-canvas)] text-[var(--c9-text)]'
                      }`}
                    >
                      <ChampionAvatar champion={champ} size="sm" locked={isLocked} />
                      <div className="leading-tight">
                        <div className="font-medium">{champ.name}</div>
                        <div className="text-[10px] text-[var(--c9-muted)] tabular-nums">
                          {entry.games}G · {entry.winrate}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {locked > 0 && (
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--c9-gold)] tabular-nums">
                  <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locked} comfort pick(s) burned in earlier Fearless games</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PoolAttritionView({
  blueTeam,
  redTeam,
  lockedChampions,
  gameNumber,
}: PoolAttritionViewProps) {
  const redAttrition = computePoolAttrition(redTeam, lockedChampions);
  const pinchTargets = redAttrition.filter((row) => row.remaining <= 2);

  return (
    <section aria-label="Fearless Draft pool attrition matrix" className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--c9-border)] bg-[var(--c9-surface)] p-5 lg:flex-row lg:items-center">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--c9-gold)]">
            Game {gameNumber} Fearless Depth Tracker
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-[var(--c9-text)]">
            Cross-Game Champion Pool Attrition Matrix
          </h2>
          <p className="mt-1 text-sm text-[var(--c9-muted)]">
            Tracks remaining comfort picks per role as Fearless Draft locks accumulate. Roles with 2 or fewer viable champions left are flagged as Phase-2 Target Ban pinch points.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-3 tabular-nums">
          <div className="rounded-lg border border-[var(--c9-border-strong)] bg-[var(--c9-elevated)] px-4 py-2.5 text-center">
            <div className="text-[11px] uppercase tracking-wider text-[var(--c9-muted)]">Fearless Locked</div>
            <div className="font-mono text-2xl font-bold text-[var(--c9-gold)]">{lockedChampions.size}</div>
          </div>
          <div className="rounded-lg border border-[var(--c9-border-strong)] bg-[var(--c9-elevated)] px-4 py-2.5 text-center">
            <div className="text-[11px] uppercase tracking-wider text-[var(--c9-muted)]">Opponent Pinch Roles</div>
            <div className="font-mono text-2xl font-bold text-[var(--c9-red)]">{pinchTargets.length}</div>
          </div>
        </div>
      </div>

      {pinchTargets.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-[var(--c9-gold)]/50 bg-[var(--c9-gold-dim)]/25 p-4 text-sm text-[var(--c9-text)]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--c9-gold)]" aria-hidden="true" />
          <div>
            <span className="font-semibold text-[var(--c9-gold)]">Actionable Pinch Opportunity: </span>
            {redTeam.name} is down to{' '}
            {pinchTargets.map((p) => `${p.role} (${p.remaining} left)`).join(', ')}. Spending Phase-2 bans on those roles forces off-meta comfort drops.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <TeamAttritionColumn
          team={blueTeam}
          sideLabel="Blue Side Roster"
          accentClass="text-[var(--c9-blue)]"
          lockedChampions={lockedChampions}
        />
        <TeamAttritionColumn
          team={redTeam}
          sideLabel="Red Side Roster"
          accentClass="text-[var(--c9-red)]"
          lockedChampions={lockedChampions}
        />
      </div>
    </section>
  );
}
