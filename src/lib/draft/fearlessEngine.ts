import { champions } from '../../data/champions';
import type { Champion, CompletedGameRecord, DraftState, DraftStep, PoolAttrition, Role, SeriesFormat, Side, TeamScoutingProfile } from './types';

export const NO_BAN = 'NO_BAN';

const roles: Role[] = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];
const draftOrder: DraftStep[] = [
  { side: 'blue', actionType: 'ban' }, { side: 'red', actionType: 'ban' },
  { side: 'blue', actionType: 'ban' }, { side: 'red', actionType: 'ban' },
  { side: 'blue', actionType: 'ban' }, { side: 'red', actionType: 'ban' },
  { side: 'blue', actionType: 'pick' }, { side: 'red', actionType: 'pick' },
  { side: 'red', actionType: 'pick' }, { side: 'blue', actionType: 'pick' },
  { side: 'blue', actionType: 'pick' }, { side: 'red', actionType: 'pick' },
  { side: 'red', actionType: 'ban' }, { side: 'blue', actionType: 'ban' },
  { side: 'red', actionType: 'ban' }, { side: 'blue', actionType: 'ban' },
  { side: 'red', actionType: 'pick' }, { side: 'blue', actionType: 'pick' },
  { side: 'blue', actionType: 'pick' }, { side: 'red', actionType: 'pick' },
];

function newSteps(): DraftStep[] {
  return draftOrder.map((step) => ({ ...step }));
}

export function createInitialDraftState(
  format: SeriesFormat = 'Bo5',
  blueTeamId = 'cloud9-kia',
  redTeamId = 'flyquest',
): DraftState {
  return { format, gameNumber: 1, blueTeamId, redTeamId, completedGames: [], steps: newSteps(), currentStep: 0 };
}

export function getFearlessLockedChampions(completedGames: CompletedGameRecord[]): Set<string> {
  return new Set(completedGames.flatMap((game) => [...game.bluePicks, ...game.redPicks]));
}

export function getAvailableChampions(state: DraftState, role?: Role, search = ''): Champion[] {
  const unavailable = getFearlessLockedChampions(state.completedGames);
  for (const step of state.steps.slice(0, state.currentStep)) {
    if (step.championId) unavailable.add(step.championId);
  }
  const query = search.trim().toLowerCase();
  return champions.filter((champion) => !unavailable.has(champion.id)
    && (!role || champion.primaryRole === role || champion.secondaryRoles.includes(role))
    && (!query || champion.name.toLowerCase().includes(query) || champion.ddragonKey.toLowerCase().includes(query)));
}

export function applyDraftAction(state: DraftState, championId: string): DraftState {
  if (!Number.isInteger(state.currentStep) || state.currentStep < 0 || state.currentStep >= draftOrder.length
    || state.currentStep >= state.steps.length) throw new Error('No draft action is available');
  const step = state.steps[state.currentStep];
  if (championId === NO_BAN) {
    if (step.actionType !== 'ban') throw new Error('Only bans may be forfeited');
  } else if (!getAvailableChampions(state).some((champion) => champion.id === championId)) {
    throw new Error('Champion is unavailable');
  }
  const steps = state.steps.map((item, index) => index === state.currentStep ? { ...item, championId } : item);
  return { ...state, steps, currentStep: state.currentStep + 1 };
}

export function undoDraftAction(state: DraftState): DraftState {
  if (!Number.isInteger(state.currentStep) || state.currentStep < 0 || state.currentStep > state.steps.length) {
    throw new Error('Invalid draft position');
  }
  if (state.currentStep === 0) return state;
  const currentStep = state.currentStep - 1;
  const steps = state.steps.map((step, index) => {
    if (index !== currentStep) return step;
    const { championId: _championId, ...undone } = step;
    return undone;
  });
  return { ...state, steps, currentStep };
}

export function swapSides(state: DraftState): DraftState {
  if (state.currentStep !== 0) throw new Error('Sides can only be swapped before the draft');
  return { ...state, blueTeamId: state.redTeamId, redTeamId: state.blueTeamId };
}

export function advanceToNextGame(state: DraftState, winnerSide: Side): DraftState {
  if (winnerSide !== 'blue' && winnerSide !== 'red') throw new Error('Invalid winner');
  if (state.currentStep !== draftOrder.length || state.steps.length !== draftOrder.length
    || state.steps.some((step) => !step.championId || (step.actionType === 'pick' && step.championId === NO_BAN))) {
    throw new Error('The draft must be complete');
  }
  const game: CompletedGameRecord = {
    gameNumber: state.gameNumber,
    blueTeamId: state.blueTeamId,
    redTeamId: state.redTeamId,
    bluePicks: state.steps.filter((step) => step.side === 'blue' && step.actionType === 'pick').map((step) => step.championId!),
    redPicks: state.steps.filter((step) => step.side === 'red' && step.actionType === 'pick').map((step) => step.championId!),
    winnerSide,
  };
  const completedGames = [...state.completedGames, game];
  const wins = new Map<string, number>();
  for (const completed of completedGames) {
    const winner = completed.winnerSide === 'blue' ? completed.blueTeamId : completed.redTeamId;
    wins.set(winner, (wins.get(winner) ?? 0) + 1);
  }
  const maxGames = state.format === 'Bo3' ? 3 : 5;
  if (state.gameNumber >= maxGames || [...wins.values()].some((count) => count >= (maxGames + 1) / 2)) {
    throw new Error('The series is complete');
  }
  return { ...state, gameNumber: state.gameNumber + 1, completedGames, steps: newSteps(), currentStep: 0 };
}

export function computePoolAttrition(team: TeamScoutingProfile, locked: Set<string>): PoolAttrition[] {
  return roles.map((role) => {
    const pool = new Set(team.players.filter((player) => player.role === role)
      .flatMap((player) => player.championPool.map((entry) => entry.championId)));
    const availableChampions = [...pool].filter((id) => !locked.has(id));
    return { role, total: pool.size, locked: pool.size - availableChampions.length, remaining: availableChampions.length, availableChampions };
  });
}

export function createSimulatedBo5Game4(blueTeam: TeamScoutingProfile, redTeam: TeamScoutingProfile): DraftState {
  let state = createInitialDraftState('Bo5', blueTeam.id, redTeam.id);
  const teams = { blue: blueTeam, red: redTeam };
  const scouted = new Set([blueTeam, redTeam].flatMap((team) => team.players.flatMap((player) => player.championPool.map((entry) => entry.championId))));

  for (let game = 1; game <= 4; game++) {
    const targetStep = game === 4 ? 10 : draftOrder.length;
    while (state.currentStep < targetStep) {
      const step = state.steps[state.currentStep];
      const available = getAvailableChampions(state);
      let choice: Champion | undefined;
      if (step.actionType === 'ban') {
        choice = available.find((champion) => !scouted.has(champion.id));
      } else {
        const team = teams[step.side];
        const pickCount = state.steps.slice(0, state.currentStep).filter((item) => item.side === step.side && item.actionType === 'pick').length;
        const role = roles[pickCount];
        const player = team.players.find((item) => item.role === role);
        choice = player?.championPool.map((entry) => available.find((champion) => champion.id === entry.championId
          && (champion.primaryRole === role || champion.secondaryRoles.includes(role)))).find((champion) => champion !== undefined)
          ?? available.find((champion) => champion.primaryRole === role || champion.secondaryRoles.includes(role))
          ?? available[0];
      }
      state = applyDraftAction(state, choice?.id ?? NO_BAN);
    }
    if (game < 4) state = advanceToNextGame(state, game === 2 ? 'red' : 'blue');
  }
  return state;
}