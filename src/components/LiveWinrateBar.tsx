'use client';

import { Activity } from 'lucide-react';
import type { WinrateEvaluation } from '../lib/draft/types';

export interface LiveWinrateBarProps {
  blueTeamName: string;
  redTeamName: string;
  evaluation: WinrateEvaluation;
}

function signed(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}`;
}

function DamageBalance({ side, ad, ap }: { side: string; ad: number; ap: number }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="mb-1.5 flex justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        <span>{side} damage</span>
        <span className="tabular-nums text-slate-300">AD {ad.toFixed(0)}% <span className="text-slate-600">/</span> AP {ap.toFixed(0)}%</span>
      </div>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-[#1f304d]" role="img" aria-label={`${side} damage: ${ad.toFixed(0)}% AD, ${ap.toFixed(0)}% AP`}>
        <div className="bg-[#f59e0b]" style={{ width: `${ad}%` }} />
        <div className="bg-slate-400" style={{ width: `${ap}%` }} />
      </div>
    </div>
  );
}

export function LiveWinrateBar({ blueTeamName, redTeamName, evaluation }: LiveWinrateBarProps) {
  const { blueWinProb, redWinProb, factorBreakdown, damageSplit } = evaluation;
  const factors = [
    ['Team / Side', factorBreakdown.baseTeamSide],
    ['Mastery', factorBreakdown.championMastery],
    ['Synergy', factorBreakdown.synergy],
    ['Matchup', factorBreakdown.matchup],
    ['Fearless', factorBreakdown.fearlessResilience],
  ] as const;

  return (
    <section aria-label="Live draft win probability" className="rounded-xl border border-[#1f304d] bg-[#0c1320] p-4 text-slate-100 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
        <span className="flex items-center gap-2"><Activity size={14} className="text-[#00aeef]" aria-hidden="true" /> Live win probability</span>
        <span>Draft model</span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-slate-300">{blueTeamName} <span className="text-[#00aeef]">/ BLUE</span></div>
          <div className="tabular-nums text-3xl font-bold leading-tight text-[#00aeef] sm:text-4xl">{blueWinProb.toFixed(1)}%</div>
        </div>
        <div className="min-w-0 text-right">
          <div className="truncate text-xs font-semibold text-slate-300"><span className="text-[#ef4444]">RED /</span> {redTeamName}</div>
          <div className="tabular-nums text-3xl font-bold leading-tight text-[#ef4444] sm:text-4xl">{redWinProb.toFixed(1)}%</div>
        </div>
      </div>
      <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-[#1f304d]" role="img" aria-label={`${blueTeamName} ${blueWinProb.toFixed(1)}%, ${redTeamName} ${redWinProb.toFixed(1)}%`}>
        <div className="bg-[#00aeef] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${blueWinProb}%` }} />
        <div className="bg-[#ef4444] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${redWinProb}%` }} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Factors shown as blue-side percentage point contributions">
        {factors.map(([label, value]) => (
          <span key={label} className="rounded border border-[#1f304d] bg-[#131e31] px-2 py-1 text-[10px] font-medium text-slate-400">
            {label} <span className={`tabular-nums ${value > 0 ? 'text-[#00aeef]' : value < 0 ? 'text-[#ef4444]' : 'text-slate-300'}`}>{signed(value)} pp</span>
          </span>
        ))}
      </div>
      <div className="mt-4 flex flex-col gap-3 border-t border-[#1f304d] pt-4 sm:flex-row sm:gap-6">
        <DamageBalance side="Blue" ad={damageSplit.blueAdPct} ap={damageSplit.blueApPct} />
        <DamageBalance side="Red" ad={damageSplit.redAdPct} ap={damageSplit.redApPct} />
      </div>
    </section>
  );
}

export default LiveWinrateBar;