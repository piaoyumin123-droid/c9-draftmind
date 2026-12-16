'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import TopBar from '@/components/TopBar';
import GridConnectorDialog from '@/components/GridConnectorDialog';
import LiveWinrateBar from '@/components/LiveWinrateBar';
import FearlessDraftRoom from '@/components/FearlessDraftRoom';
import MacroScoutingView from '@/components/MacroScoutingView';
import PoolAttritionView from '@/components/PoolAttritionView';
import CoachBriefView from '@/components/CoachBriefView';
import { demoTeams } from '@/data/demoDataset';
import { getDraftRecommendations } from '@/lib/draft/copilotEngine';
import {
  advanceToNextGame,
  applyDraftAction,
  createInitialDraftState,
  createSimulatedBo5Game4,
  getFearlessLockedChampions,
  swapSides,
  undoDraftAction,
} from '@/lib/draft/fearlessEngine';
import type { ScoutingApiResponse, SeriesFormat, Side, TeamScoutingProfile } from '@/lib/draft/types';
import { evaluateDraftWinrate } from '@/lib/draft/winrateEngine';

type Tab = 'draft' | 'scouting' | 'attrition' | 'brief';
type Mode = ScoutingApiResponse['activeMode'];

const tabs: { id: Tab; label: string }[] = [
  { id: 'draft', label: 'Fearless Draft Room' },
  { id: 'scouting', label: 'Macro Scouting' },
  { id: 'attrition', label: 'Pool Attrition' },
  { id: 'brief', label: 'Coach Brief' },
];

function isCloud9(team: TeamScoutingProfile): boolean {
  return [team.id, team.name].some((value) => ['cloud9kia', 'cloud9', 'c9'].includes(value.toLowerCase().replace(/[^a-z0-9]/g, '')));
}

const initialC9 = demoTeams.find(isCloud9)!;
const initialOpponent = demoTeams.find((team) => !isCloud9(team))!;

export default function Home() {
  const [activeMode, setActiveMode] = useState<Mode>('demo');
  const [gridCacheAvailable, setGridCacheAvailable] = useState(false);
  const [gridMeta, setGridMeta] = useState<ScoutingApiResponse['gridMeta']>(null);
  const [teams, setTeams] = useState<TeamScoutingProfile[]>(demoTeams);
  const [selectedOpponentId, setSelectedOpponentId] = useState(initialOpponent.id);
  const [activeTab, setActiveTab] = useState<Tab>('draft');
  const [draftState, setDraftState] = useState(() => createInitialDraftState('Bo5', initialC9.id, initialOpponent.id));
  const [gridDialogOpen, setGridDialogOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const selectedOpponentRef = useRef(initialOpponent.id);
  const requestId = useRef(0);

  const c9Team = teams.find(isCloud9);
  const opponent = teams.find((team) => !isCloud9(team) && team.id === selectedOpponentId);
  const blueTeam = draftState.blueTeamId === c9Team?.id ? c9Team : opponent;
  const redTeam = draftState.redTeamId === c9Team?.id ? c9Team : opponent;
  const evaluation = useMemo(() => blueTeam && redTeam ? evaluateDraftWinrate(draftState, blueTeam, redTeam) : null, [draftState, blueTeam, redTeam]);
  const recommendations = useMemo(() => blueTeam && redTeam ? getDraftRecommendations(draftState, blueTeam, redTeam) : [], [draftState, blueTeam, redTeam]);
  const lockedChampions = useMemo(() => getFearlessLockedChampions(draftState.completedGames), [draftState.completedGames]);

  async function loadScouting(mode: Mode) {
    const id = ++requestId.current;
    try {
      const response = await fetch(`/api/scouting?mode=${mode}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('Scouting request failed');
      const data: ScoutingApiResponse = await response.json();
      if (id !== requestId.current) return;
      const nextC9 = data.teams.find(isCloud9);
      const opponents = data.teams.filter((team) => !isCloud9(team));
      const nextOpponent = opponents.find((team) => team.id === selectedOpponentRef.current) ?? opponents[0];
      selectedOpponentRef.current = nextOpponent?.id ?? '';
      setTeams(data.teams);
      setActiveMode(data.activeMode);
      setGridCacheAvailable(data.gridCacheAvailable);
      setGridMeta(data.gridMeta);
      setSelectedOpponentId(selectedOpponentRef.current);
      if (nextC9 && nextOpponent) {
        setDraftState((state) => {
          const sameTeams = [state.blueTeamId, state.redTeamId].includes(nextC9.id)
            && [state.blueTeamId, state.redTeamId].includes(nextOpponent.id);
          return sameTeams ? state : createInitialDraftState(state.format, nextC9.id, nextOpponent.id);
        });
      }
      setNotice('');
    } catch {
      if (id === requestId.current) setNotice('Unable to refresh scouting data. The current dataset remains available.');
    }
  }

  useEffect(() => {
    void loadScouting('grid-local');
    return () => { requestId.current += 1; };
  }, []);

  function changeOpponent(id: string) {
    if (!c9Team || !teams.some((team) => team.id === id && !isCloud9(team))) return;
    selectedOpponentRef.current = id;
    setSelectedOpponentId(id);
    setDraftState((state) => createInitialDraftState(state.format, c9Team.id, id));
    setNotice('');
  }

  function resetDraft(format: SeriesFormat = draftState.format) {
    if (blueTeam && redTeam) setDraftState(createInitialDraftState(format, blueTeam.id, redTeam.id));
    setNotice('');
  }

  function advanceGame(winner: Side) {
    try {
      const nextState = advanceToNextGame(draftState, winner);
      setDraftState(nextState);
      setNotice('');
    } catch {
      setNotice('The series is complete. Reset the draft to start a new series.');
    }
  }

  function applyChampion(id: string) {
    try {
      setDraftState(applyDraftAction(draftState, id));
      setNotice('');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to apply the draft action.');
    }
  }

  function swapDraftSides() {
    try {
      setDraftState(swapSides(draftState));
      setNotice('');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to swap sides.');
    }
  }

  function selectTab(event: React.KeyboardEvent<HTMLDivElement>) {
    const current = tabs.findIndex((tab) => tab.id === activeTab);
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (current + tabs.length - 1) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    setActiveTab(tabs[next].id);
    document.getElementById(`tab-${tabs[next].id}`)?.focus();
  }

  return (
    <div className="min-h-screen">
      <div className="no-print sticky top-0 z-40">
        <TopBar activeMode={activeMode} gridCacheAvailable={gridCacheAvailable} teams={teams} selectedOpponentId={selectedOpponentId}
          onModeChange={(mode) => void loadScouting(mode)} onOpponentChange={changeOpponent}
          onSimulate={() => { if (c9Team && opponent) { setDraftState(createSimulatedBo5Game4(c9Team, opponent)); setActiveTab('draft'); setNotice(''); } }}
          onOpenGridData={() => setGridDialogOpen(true)} />
        <nav aria-label="Coaching views" className="border-b border-[var(--c9-border)] bg-[var(--c9-surface)]">
          <div role="tablist" aria-label="Coaching views" onKeyDown={selectTab} className="mx-auto flex max-w-[1920px] flex-nowrap overflow-x-auto px-4 lg:px-6">
            {tabs.map((tab) => <button key={tab.id} id={`tab-${tab.id}`} type="button" role="tab" aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`} tabIndex={activeTab === tab.id ? 0 : -1} onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 whitespace-nowrap px-4 py-3 text-sm font-semibold ${activeTab === tab.id ? 'text-[var(--c9-blue)]' : 'text-[var(--c9-muted)] hover:text-[var(--c9-text)]'}`}>{tab.label}</button>)}
          </div>
        </nav>
      </div>
      <main className="mx-auto max-w-[1920px] px-4 py-4 lg:px-6">
        {notice && <p role="status" className="no-print mb-4 rounded-lg border border-[var(--c9-gold)]/40 bg-[var(--c9-gold-dim)] p-3 text-sm text-[var(--c9-text)]">{notice}</p>}
        {c9Team && opponent && blueTeam && redTeam && evaluation ? (
          <div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
            {activeTab === 'draft' && <div className="space-y-4"><LiveWinrateBar blueTeamName={blueTeam.name} redTeamName={redTeam.name} evaluation={evaluation} />
              <FearlessDraftRoom draftState={draftState} blueTeam={blueTeam} redTeam={redTeam} evaluation={evaluation} recommendations={recommendations}
                onApplyChampion={applyChampion} onUndo={() => setDraftState(undoDraftAction)}
                onSwapSides={swapDraftSides} onReset={() => resetDraft()} onFormatChange={resetDraft} onAdvanceGame={advanceGame} /></div>}
            {activeTab === 'scouting' && <MacroScoutingView c9Team={c9Team} opponent={opponent} />}
            {activeTab === 'attrition' && <PoolAttritionView blueTeam={blueTeam} redTeam={redTeam} lockedChampions={lockedChampions} gameNumber={draftState.gameNumber} />}
            {activeTab === 'brief' && <CoachBriefView c9Team={c9Team} opponent={opponent} draftState={draftState} evaluation={evaluation} recommendations={recommendations} lockedChampions={lockedChampions} activeMode={activeMode} />}
          </div>
        ) : <p className="rounded-lg border border-[var(--c9-border)] p-5 text-sm text-[var(--c9-muted)]">The active dataset must include Cloud9 and an opponent to display coaching views. Switch to the demo dataset or refresh local GRID data.</p>}
      </main>
      <footer className="mx-auto max-w-[1920px] border-t border-[var(--c9-border)] px-4 py-4 text-xs leading-relaxed text-[var(--c9-muted)] lg:px-6">
        C9 DraftMind isn’t endorsed by Riot Games and doesn’t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
      </footer>
      <GridConnectorDialog open={gridDialogOpen} onClose={() => setGridDialogOpen(false)} activeMode={activeMode} gridCacheAvailable={gridCacheAvailable} gridMeta={gridMeta} onModeChange={(mode) => void loadScouting(mode)} onRefresh={() => void loadScouting(activeMode)} />
    </div>
  );
}