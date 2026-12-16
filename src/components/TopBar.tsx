'use client';

import { ChevronDown, Database, Play, Radio } from 'lucide-react';
import type { ScoutingApiResponse, TeamScoutingProfile } from '@/lib/draft/types';

export interface TopBarProps {
  activeMode: ScoutingApiResponse['activeMode'];
  gridCacheAvailable: boolean;
  teams: TeamScoutingProfile[];
  selectedOpponentId: string;
  onModeChange: (mode: ScoutingApiResponse['activeMode']) => void;
  onOpponentChange: (teamId: string) => void;
  onSimulate: () => void;
  onOpenGridData: () => void;
}

export default function TopBar({
  activeMode,
  gridCacheAvailable,
  teams,
  selectedOpponentId,
  onModeChange,
  onOpponentChange,
  onSimulate,
  onOpenGridData,
}: TopBarProps) {
  const isGridMode = activeMode === 'grid-local';
  const opponents = teams.filter((team) => {
    const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
    return ![team.id, team.name].some((value) => ['cloud9kia', 'cloud9', 'c9'].includes(normalize(value)));
  });
  const opponentId = opponents.some((team) => team.id === selectedOpponentId) ? selectedOpponentId : '';

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--c9-border)] bg-[var(--c9-surface)] text-[var(--c9-text)]">
      <div className="mx-auto flex max-w-[1920px] flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-6">
        <div className="flex min-w-0 items-center justify-between gap-3 lg:justify-start lg:gap-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <svg aria-hidden="true" viewBox="0 0 40 40" className="h-9 w-9 shrink-0 text-[var(--c9-blue)]" fill="none">
              <path d="M20 3 35 11.5v17L20 37 5 28.5v-17L20 3Z" stroke="currentColor" strokeWidth="2" />
              <path d="M19 11h-4.5L9 16.5v7L14.5 29H19v-4h-3l-3-3v-4l3-3h3v-4Zm3 0h5l4 4v7l-4 4h-2v3h-4v-7h4.5l1.5-1.5V19h-5l-2-2v-4l2-2Zm3 4v1h2v-1h-2Z" fill="currentColor" />
            </svg>
            <div className="min-w-0 leading-none">
              <div className="whitespace-nowrap font-display text-base font-bold tracking-tight sm:text-lg">C9 <span className="text-[var(--c9-blue)]">DraftMind</span></div>
              <div className="mt-1 hidden whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--c9-muted)] sm:block">Scouting &amp; Draft Intelligence</div>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-label="Use local GRID data"
            aria-checked={isGridMode}
            disabled={!gridCacheAvailable && !isGridMode}
            title={!gridCacheAvailable && !isGridMode ? 'Local GRID cache is not available' : `Switch to ${isGridMode ? 'pro demo dataset' : 'local GRID data'}`}
            onClick={() => onModeChange(isGridMode ? 'demo' : 'grid-local')}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--c9-border-strong)] bg-[var(--c9-elevated)] px-3 py-2 text-xs font-medium text-[var(--c9-text)] transition-colors enabled:hover:border-[var(--c9-blue)] disabled:cursor-not-allowed"
          >
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${isGridMode ? 'bg-[var(--c9-emerald)]' : 'bg-[var(--c9-blue)]'}`} />
            <span>{isGridMode ? 'Local GRID Live' : 'Pro Demo Dataset'}</span>
          </button>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 lg:flex lg:gap-3">
          <div className="relative min-w-0 lg:w-44">
            <select
              aria-label="Select opponent"
              value={opponentId}
              disabled={opponents.length === 0}
              onChange={(event) => onOpponentChange(event.target.value)}
              className="h-10 w-full appearance-none rounded-md border border-[var(--c9-border-strong)] bg-[var(--c9-elevated)] pl-3 pr-9 text-sm font-medium text-[var(--c9-text)] disabled:cursor-not-allowed disabled:text-[var(--c9-muted)]"
            >
              <option value="" disabled>{opponents.length ? 'Select opponent' : 'No opponents available'}</option>
              {opponents.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--c9-muted)]" />
          </div>

          <button
            type="button"
            onClick={onOpenGridData}
            aria-haspopup="dialog"
            className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[var(--c9-border-strong)] bg-[var(--c9-elevated)] px-3 text-sm font-semibold text-[var(--c9-text)] transition-colors hover:border-[var(--c9-blue)]"
          >
            <Database aria-hidden="true" className="h-4 w-4 text-[var(--c9-blue)]" />
            GRID Data
          </button>

          <button
            type="button"
            onClick={onSimulate}
            className="col-span-2 inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[var(--c9-blue)] px-4 text-sm font-bold text-[var(--c9-canvas)] transition-colors hover:bg-[#50c9f5]"
          >
            <Play aria-hidden="true" className="h-4 w-4 fill-current" />
            Simulate Bo5 Fearless Draft
            <Radio aria-hidden="true" className="hidden h-4 w-4 xl:block" />
          </button>
        </div>
      </div>
    </header>
  );
}