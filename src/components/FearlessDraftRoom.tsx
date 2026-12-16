'use client';

import { useState } from 'react';
import { ArrowLeftRight, ArrowRight, Bot, LockKeyhole, RotateCcw, Search, ShieldBan, Sparkles, Undo2 } from 'lucide-react';
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts';
import { champions } from '../data/champions';
import { getFearlessLockedChampions, NO_BAN } from '../lib/draft/fearlessEngine';
import type { CopilotRecommendation, DraftActionType, DraftState, Role, SeriesFormat, Side, TeamScoutingProfile, WinrateEvaluation } from '../lib/draft/types';
import ChampionAvatar from './ChampionAvatar';

export interface FearlessDraftRoomProps {
  draftState: DraftState;
  blueTeam: TeamScoutingProfile;
  redTeam: TeamScoutingProfile;
  evaluation: WinrateEvaluation;
  recommendations: CopilotRecommendation[];
  onApplyChampion: (championId: string) => void;
  onUndo: () => void;
  onSwapSides: () => void;
  onReset: () => void;
  onFormatChange: (format: SeriesFormat) => void;
  onAdvanceGame: (winnerSide: Side) => void;
}

const championById = new Map(champions.map((champion) => [champion.id, champion]));
const roles: Role[] = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];
const roleHints = ['Top', 'Jg', 'Mid', 'Bot', 'Sup'];
const cardClass = 'min-w-0 rounded-xl border border-[#1f304d] bg-[#0c1320]';
const controlClass = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-md border border-[#1f304d] bg-[#131e31] px-3 text-xs font-semibold text-slate-300 transition-colors enabled:hover:border-[#00aeef] enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40';

function SidePanel({ state, team, side }: { state: DraftState; team: TeamScoutingProfile; side: Side }) {
  const isBlue = side === 'blue';
  const slots = (actionType: DraftActionType) => state.steps
    .map((step, index) => ({ step, index }))
    .filter(({ step }) => step.side === side && step.actionType === actionType);

  return (
    <section aria-label={`${team.name} ${side} draft`} className={`${cardClass} p-4`}>
      <div className="mb-4 flex items-center gap-2">
        <span className={`h-8 w-1 rounded-full ${isBlue ? 'bg-[#00aeef]' : 'bg-[#ef4444]'}`} />
        <div className="min-w-0">
          <div className={`text-[10px] font-bold uppercase tracking-[0.16em] ${isBlue ? 'text-[#00aeef]' : 'text-[#ef4444]'}`}>{side} side</div>
          <h2 className="truncate font-display text-base font-bold text-slate-100">{team.name}</h2>
        </div>
      </div>
      {(['ban', 'pick'] as const).map((actionType) => (
        <div key={actionType} className={actionType === 'pick' ? 'mt-4' : ''}>
          <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            <span>{actionType === 'ban' ? 'Bans' : 'Picks'}</span><span className="tabular-nums">{slots(actionType).filter(({ index }) => index < state.currentStep).length} / 5</span>
          </div>
          <div className="space-y-1.5">
            {slots(actionType).map(({ step, index }, slotIndex) => {
              const active = index === state.currentStep;
              const id = index < state.currentStep ? step.championId : undefined;
              const champion = id ? championById.get(id) : undefined;
              return (
                <div key={index} className={`flex min-h-11 items-center gap-2 rounded-md border px-2 py-1 ${active ? (isBlue ? 'border-[#00aeef] bg-[#00aeef]/10 shadow-[0_0_12px_rgba(0,174,239,0.2)]' : 'border-[#ef4444] bg-[#ef4444]/10 shadow-[0_0_12px_rgba(239,68,68,0.2)]') : 'border-[#1f304d] bg-[#131e31]/60'}`}>
                  {champion ? <ChampionAvatar champion={champion} size="sm" dimmed={actionType === 'ban'} /> : <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-dashed border-[#2c436b] text-slate-500">{actionType === 'ban' ? <ShieldBan size={14} /> : <span className="text-xs tabular-nums">{slotIndex + 1}</span>}</span>}
                  <div className="min-w-0 flex-1">
                    <div className={`truncate text-xs font-semibold ${id ? 'text-slate-100' : 'text-slate-500'}`}>{champion?.name ?? (id === NO_BAN ? 'No ban' : id ?? (active ? 'On the clock' : 'Awaiting selection'))}</div>
                    <div className="text-[10px] uppercase tracking-wide text-slate-500">{actionType === 'pick' ? `Pick ${slotIndex + 1} · ${roleHints[slotIndex]} hint` : `Ban ${slotIndex + 1}`}</div>
                  </div>
                  {active && <span className={`text-[9px] font-bold uppercase ${isBlue ? 'text-[#00aeef]' : 'text-[#ef4444]'}`}>Active</span>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}

export function FearlessDraftRoom({ draftState, blueTeam, redTeam, evaluation, recommendations, onApplyChampion, onUndo, onSwapSides, onReset, onFormatChange, onAdvanceGame }: FearlessDraftRoomProps) {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<Role | 'All'>('All');
  const maxGames = draftState.format === 'Bo3' ? 3 : 5;
  const winsNeeded = Math.floor(maxGames / 2) + 1;
  const winsFor = (teamId: string) => draftState.completedGames.filter((game) => (game.winnerSide === 'blue' ? game.blueTeamId : game.redTeamId) === teamId).length;
  const blueWins = winsFor(draftState.blueTeamId);
  const redWins = winsFor(draftState.redTeamId);
  const seriesFinished = blueWins >= winsNeeded || redWins >= winsNeeded || draftState.completedGames.length >= maxGames;
  const current = draftState.currentStep < 20 ? draftState.steps[draftState.currentStep] : undefined;
  const locked = getFearlessLockedChampions(draftState.completedGames);
  const used = new Map(draftState.steps.slice(0, draftState.currentStep).filter((step) => step.championId && step.championId !== NO_BAN).map((step) => [step.championId!, step.actionType]));
  const query = search.trim().toLowerCase();
  const filtered = champions.filter((champion) => (role === 'All' || champion.primaryRole === role || champion.secondaryRoles.includes(role)) && (!query || champion.name.toLowerCase().includes(query) || champion.ddragonKey.toLowerCase().includes(query)));
  const radarData = (['early', 'mid', 'late', 'teamfight', 'objective', 'engage'] as const).map((key) => ({ subject: key[0].toUpperCase() + key.slice(1), blue: evaluation.blueCompScores[key], red: evaluation.redCompScores[key] }));

  return (
    <div className="min-w-0 space-y-3 text-slate-100">
      <section aria-label="Series controls" className={`${cardClass} p-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-md border border-[#1f304d] bg-[#060a11] p-1" role="group" aria-label="Series format">
              {(['Bo3', 'Bo5'] as const).map((format) => <button key={format} type="button" aria-pressed={draftState.format === format} onClick={() => onFormatChange(format)} className={`rounded px-3 py-1.5 text-xs font-bold ${draftState.format === format ? 'bg-[#00aeef] text-[#060a11]' : 'text-slate-400 hover:text-white'}`}>{format}</button>)}
            </div>
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Game <span className="tabular-nums text-slate-100">{draftState.gameNumber} / {maxGames}</span></span>
            <span role="img" aria-label={`Series score: ${blueTeam.name} ${blueWins}, ${redTeam.name} ${redWins}`} className="rounded-md border border-[#1f304d] bg-[#131e31] px-3 py-1.5 font-mono text-sm font-bold tabular-nums"><span className="text-[#00aeef]">{blueWins}</span><span className="px-2 text-slate-500">:</span><span className="text-[#ef4444]">{redWins}</span></span>
            <span className={`rounded-md border px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider ${current?.side === 'red' ? 'border-[#ef4444]/40 bg-[#ef4444]/10 text-[#ef4444]' : 'border-[#00aeef]/40 bg-[#00aeef]/10 text-[#00aeef]'}`}>{current ? `Step ${draftState.currentStep + 1} / 20 — ${current.side} ${current.actionType}` : 'Draft complete'}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onUndo} disabled={draftState.currentStep === 0} className={controlClass}><Undo2 size={14} aria-hidden="true" /> Undo</button>
            <button type="button" onClick={onSwapSides} disabled={draftState.currentStep > 0} className={controlClass}><ArrowLeftRight size={14} aria-hidden="true" /> Swap Sides</button>
            <button type="button" onClick={onReset} className={controlClass}><RotateCcw size={14} aria-hidden="true" /> Reset</button>
          </div>
        </div>
        {draftState.currentStep === 20 && !seriesFinished && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#1f304d] pt-3">
            {(['blue', 'red'] as const).map((side) => <button key={side} type="button" onClick={() => onAdvanceGame(side)} className={`${controlClass} ${side === 'blue' ? 'enabled:border-[#00aeef]/50 enabled:text-[#00aeef]' : 'enabled:border-[#ef4444]/50 enabled:text-[#ef4444]'}`}>{side === 'blue' ? 'Blue' : 'Red'} Won <ArrowRight size={14} aria-hidden="true" /> Next Game</button>)}
          </div>
        )}
      </section>

      <section aria-label="Fearless locked pool" className="rounded-xl border border-[#f59e0b]/25 bg-[#f59e0b]/5 p-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#f59e0b]"><LockKeyhole size={15} aria-hidden="true" /> Fearless locked pool <span className="rounded-full border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-2 py-0.5 tabular-nums">{locked.size}</span></div>
          {draftState.completedGames.length === 0 ? <span className="text-xs text-slate-500">No champions locked yet</span> : draftState.completedGames.map((game) => (
            <div key={game.gameNumber} className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-bold uppercase text-slate-400">Game {game.gameNumber}</span>
              {[...game.bluePicks, ...game.redPicks].map((id, index) => {
                const champion = championById.get(id);
                return <span key={`${id}-${index}`} title={champion?.name ?? id} className="inline-flex items-center gap-1 rounded border border-[#f59e0b]/25 bg-[#131e31] px-1.5 py-1 text-[10px] font-medium text-slate-300"><LockKeyhole size={10} className="text-[#f59e0b]" aria-hidden="true" />{champion?.name ?? id}</span>;
              })}
            </div>
          ))}
        </div>
      </section>

      <div className="grid min-w-0 gap-3 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-3"><SidePanel state={draftState} team={blueTeam} side="blue" /></div>
        <section aria-label="Champion picker" className={`${cardClass} p-4 lg:col-span-5`}>
          <div className="flex items-center justify-between gap-2"><div><div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#00aeef]">Draft board</div><h2 className="mt-1 font-display text-lg font-bold">Champion Pool</h2></div><span className="text-xs tabular-nums text-slate-500">{filtered.length} shown</span></div>
          <label className="relative mt-4 block"><Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><span className="sr-only">Search champions</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search champions" className="h-10 w-full rounded-md border border-[#1f304d] bg-[#060a11] pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500" /></label>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter by role">{(['All', ...roles] as const).map((item) => <button key={item} type="button" aria-pressed={role === item} onClick={() => setRole(item)} className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${role === item ? 'border-[#00aeef] bg-[#00aeef]/10 text-[#00aeef]' : 'border-[#1f304d] text-slate-400 hover:text-white'}`}>{item}</button>)}</div>
          <div className="mt-4 max-h-[620px] overflow-y-auto pr-1"><div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
            {filtered.map((champion) => {
              const isLocked = locked.has(champion.id);
              const action = used.get(champion.id);
              const disabled = isLocked || !!action || !current || seriesFinished;
              const status = isLocked ? 'Fearless locked' : action === 'ban' ? 'Banned' : action === 'pick' ? 'Picked' : !current ? 'Draft complete' : seriesFinished ? 'Series complete' : 'Available';
              return <button key={champion.id} type="button" disabled={disabled} onClick={() => onApplyChampion(champion.id)} aria-label={`${champion.name}, ${champion.primaryRole}, ${status}`} className="flex min-w-0 items-center gap-2 rounded-lg border border-[#1f304d] bg-[#131e31]/70 p-2 text-left transition-colors enabled:hover:border-[#00aeef] disabled:cursor-not-allowed"><ChampionAvatar champion={champion} size="sm" locked={isLocked} dimmed={!!action} /><span className="min-w-0"><span className={`block truncate text-xs font-semibold ${disabled ? 'text-slate-500' : 'text-slate-100'}`}>{champion.name}</span><span className="block truncate text-[10px] text-slate-500">{champion.primaryRole}</span>{(isLocked || action) && <span className={`block truncate text-[10px] font-semibold ${isLocked ? 'text-[#f59e0b]' : 'text-slate-400'}`}>{status}</span>}</span></button>;
            })}
          </div>{filtered.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No champions match your filters.</p>}</div>
        </section>
        <div className="min-w-0 space-y-3 lg:col-span-4">
          <SidePanel state={draftState} team={redTeam} side="red" />
          <section aria-label="AI draft copilot" className={`${cardClass} p-4`}>
            <div className="flex items-center gap-2"><span className="rounded-md bg-[#00aeef]/10 p-2 text-[#00aeef]"><Bot size={17} aria-hidden="true" /></span><div><h2 className="font-display text-sm font-bold">AI Draft Copilot</h2><p className="text-[10px] uppercase tracking-wider text-slate-500">Top recommendations</p></div><Sparkles size={15} aria-hidden="true" className="ml-auto text-[#00aeef]" /></div>
            <div className="mt-3 space-y-2">{recommendations.slice(0, 3).map((recommendation, index) => {
              const champion = championById.get(recommendation.championId);
              const unavailable = !current || seriesFinished || current.actionType !== recommendation.actionType || locked.has(recommendation.championId) || used.has(recommendation.championId) || !champion;
              return <div key={`${recommendation.championId}-${index}`} className="rounded-lg border border-[#1f304d] bg-[#131e31]/60 p-3"><div className="flex items-center gap-2">{champion ? <ChampionAvatar champion={champion} size="sm" /> : <span className="h-8 w-8 shrink-0 rounded-md bg-[#1f304d]" />}<div className="min-w-0 flex-1"><div className="truncate text-xs font-bold">{champion?.name ?? recommendation.championId}</div><span className={`text-[10px] font-bold uppercase ${recommendation.actionType === 'ban' ? 'text-[#ef4444]' : 'text-[#00aeef]'}`}>{recommendation.actionType === 'ban' ? 'Target ban' : 'Pick'} · {recommendation.targetRole}</span></div><span className={`whitespace-nowrap font-mono text-xs font-bold tabular-nums ${recommendation.winrateDelta >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'}`}>{recommendation.winrateDelta >= 0 ? '+' : ''}{recommendation.winrateDelta.toFixed(1)}% WR</span></div><p className="mt-2 text-xs leading-relaxed text-slate-400">{recommendation.rationale}</p><div className="mt-2 flex flex-wrap items-center gap-1">{recommendation.tacticalTags.map((tag) => <span key={tag} className="rounded border border-[#1f304d] px-1.5 py-0.5 text-[10px] text-slate-400">{tag}</span>)}<button type="button" onClick={() => onApplyChampion(recommendation.championId)} disabled={unavailable} className="ml-auto rounded border border-[#00aeef]/40 px-2 py-1 text-[10px] font-bold uppercase text-[#00aeef] enabled:hover:bg-[#00aeef]/10 disabled:cursor-not-allowed disabled:opacity-40">Apply</button></div></div>;
            })}{recommendations.length === 0 && <p className="py-3 text-xs text-slate-500">No recommendations available for this step.</p>}</div>
          </section>
          <section aria-label="Composition comparison" className={`${cardClass} p-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-sm font-bold">Composition Profile</h2><div className="flex gap-3 text-[10px] font-bold uppercase"><span className="flex items-center gap-1 text-[#00aeef]"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#00aeef]" /> Blue</span><span className="flex items-center gap-1 text-[#ef4444]"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#ef4444]" /> Red</span></div></div>
            <ResponsiveContainer width="100%" height={220}><RadarChart role="img" aria-label={`Composition profile: ${radarData.map(({ subject, blue, red }) => `${subject}, ${blueTeam.name} ${blue}, ${redTeam.name} ${red}`).join('; ')}`} data={radarData} outerRadius="65%"><PolarGrid stroke="#2c436b" /><PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} /><PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} /><Radar name={blueTeam.name} dataKey="blue" stroke="#00AEEF" fill="#00AEEF" fillOpacity={0.2} isAnimationActive={false} /><Radar name={redTeam.name} dataKey="red" stroke="#EF4444" fill="#EF4444" fillOpacity={0.15} isAnimationActive={false} /></RadarChart></ResponsiveContainer>
          </section>
        </div>
      </div>
    </div>
  );
}

export default FearlessDraftRoom;