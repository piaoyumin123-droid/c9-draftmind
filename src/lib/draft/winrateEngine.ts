import { champions } from '../../data/champions';
import type { Champion, CompScores, DraftState, PlayerProfile, Role, Side, TeamScoutingProfile, WinrateEvaluation } from './types';

const roles: Role[] = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];
const championById = new Map(champions.map((champion) => [champion.ddragonKey, champion]));
const ratingScale = Math.max(...champions.map((champion) => Math.max(
  champion.early, champion.mid, champion.late, champion.engage, champion.objective, champion.teamfight,
)).filter(Number.isFinite), 0) <= 10 ? 10 : 1;

function finite(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function winrate(value: number): number {
  return clamp(finite(value, 50), 0, 100);
}

function poolEntry(player: PlayerProfile | undefined, championId: string) {
  return player?.championPool.find((entry) => entry.championId === championId);
}

function masteryValue(player: PlayerProfile | undefined, champion: Champion): number {
  const entry = poolEntry(player, champion.ddragonKey);
  if (!entry) return 0;
  const games = Math.max(0, finite(entry.games));
  const confidence = games / (games + 8);
  return (winrate(entry.winrate) - 50) * confidence * 0.13 + Math.min(Math.log1p(games), 4) * 0.18;
}

export interface AssignedPick {
  champion: Champion;
  role: Role;
  player: PlayerProfile | undefined;
}

export function assignDraftRoles(picks: Champion[], team: TeamScoutingProfile): AssignedPick[] {
  const selected = picks.slice(0, roles.length);
  let bestScore = -Infinity;
  let best: AssignedPick[] = [];

  function visit(index: number, used: Set<Role>, assigned: AssignedPick[], score: number): void {
    if (index === selected.length) {
      if (score > bestScore) {
        bestScore = score;
        best = assigned.slice();
      }
      return;
    }
    const champion = selected[index];
    for (const role of roles) {
      if (used.has(role)) continue;
      const player = team.players.find((candidate) => candidate.role === role);
      const fit = champion.primaryRole === role ? 2 : champion.secondaryRoles.includes(role) ? 1 : -4;
      used.add(role);
      assigned.push({ champion, role, player });
      visit(index + 1, used, assigned, score + fit + masteryValue(player, champion));
      assigned.pop();
      used.delete(role);
    }
  }
  visit(0, new Set(), [], 0);
  return best;
}

export function completedDraftSteps(state: DraftState) {
  return state.steps.slice(0, clamp(Math.floor(finite(state.currentStep)), 0, state.steps.length));
}

export function getDraftPicks(state: DraftState, side: Side): Champion[] {
  return completedDraftSteps(state)
    .filter((step) => step.side === side && step.actionType === 'pick' && step.championId !== undefined)
    .map((step) => championById.get(step.championId!))
    .filter((champion): champion is Champion => champion !== undefined);
}

export function previousPickIds(state: DraftState): Set<string> {
  return new Set(state.completedGames.flatMap((game) => [...game.bluePicks, ...game.redPicks]));
}

function compScores(picks: Champion[]): CompScores {
  const score = (key: keyof CompScores) => picks.length
    ? picks.reduce((sum, champion) => sum + clamp(finite(champion[key]) * ratingScale, 0, 100), 0) / picks.length
    : 0;
  return {
    early: score('early'), mid: score('mid'), late: score('late'),
    teamfight: score('teamfight'), objective: score('objective'), engage: score('engage'),
  };
}

function compositionValue(picks: Champion[], scores: CompScores): number {
  const coverage = Math.min(picks.length, 5) / 5;
  const rating = (scores.early + scores.mid + scores.late + scores.teamfight + scores.objective + scores.engage) / 6;
  let pairs = 0;
  for (let i = 0; i < picks.length; i++) {
    for (let j = i + 1; j < picks.length; j++) {
      const a = picks[i];
      const b = picks[j];
      if (a.synergies.includes(b.ddragonKey) || b.synergies.includes(a.ddragonKey)) pairs += 0.65;
      pairs += Math.min(a.compTags.filter((tag) => b.compTags.includes(tag)).length, 2) * 0.12;
    }
  }
  return (rating - 50) * coverage * 0.12 + Math.min(pairs, 3);
}

function matchupValue(picks: Champion[], opponents: Champion[]): number {
  let value = 0;
  for (const pick of picks) {
    for (const opponent of opponents) {
      if (pick.counters.includes(opponent.ddragonKey)) value += 0.7;
      if (opponent.counters.includes(pick.ddragonKey)) value -= 0.7;
    }
  }
  return value;
}

function resilience(team: TeamScoutingProfile, locked: Set<string>, gameNumber: number): number {
  const phaseWinrate = gameNumber >= 3 ? team.fearlessDeepWinrate : team.fearlessEarlyWinrate;
  const fractions = team.players.map((player) => {
    const pool = new Set(player.championPool.map((entry) => entry.championId));
    if (!pool.size) return 1;
    return [...pool].filter((id) => !locked.has(id)).length / pool.size;
  });
  const remaining = fractions.length ? fractions.reduce((sum, fraction) => sum + fraction, 0) / fractions.length : 1;
  return (winrate(phaseWinrate) - 50) * 0.12 + (remaining - 1) * 5;
}

function deniedPoolValue(team: TeamScoutingProfile, championId: string): number {
  const champion = championById.get(championId);
  if (!champion) return 0;
  let value = 0;
  for (const player of team.players) {
    const entry = poolEntry(player, championId);
    if (!entry) continue;
    const games = Math.max(0, finite(entry.games));
    const confidence = games / (games + 8);
    const depth = new Set(player.championPool.map((item) => item.championId)).size;
    value = Math.max(value, 0.25 + 0.65 * confidence + Math.max(0, winrate(entry.winrate) - 50) * confidence * 0.025 + 0.5 / Math.max(depth, 1));
  }
  return value || 0.08;
}

function damageSplit(picks: Champion[]): [number, number] {
  if (!picks.length) return [50, 50];
  const ad = picks.reduce((sum, champion) => sum + (champion.damageType === 'AD' ? 1 : champion.damageType === 'Mixed' ? 0.5 : 0), 0);
  const adPct = ad / picks.length * 100;
  return [adPct, 100 - adPct];
}

export function evaluateDraftWinrate(
  state: DraftState,
  blueTeam: TeamScoutingProfile,
  redTeam: TeamScoutingProfile,
): WinrateEvaluation {
  const bluePicks = getDraftPicks(state, 'blue');
  const redPicks = getDraftPicks(state, 'red');
  const blueCompScores = compScores(bluePicks);
  const redCompScores = compScores(redPicks);
  const blueAssigned = assignDraftRoles(bluePicks, blueTeam);
  const redAssigned = assignDraftRoles(redPicks, redTeam);
  const mastery = (picks: AssignedPick[]) => picks.reduce((sum, pick) => sum + masteryValue(pick.player, pick.champion), 0);
  const bans = completedDraftSteps(state).filter((step) => step.actionType === 'ban' && step.championId !== undefined);
  const banValue = bans.reduce((sum, step) => sum + (step.side === 'blue'
    ? deniedPoolValue(redTeam, step.championId!)
    : -deniedPoolValue(blueTeam, step.championId!)), 0);
  const locked = previousPickIds(state);
  const factorBreakdown = {
    baseTeamSide: 1 + (winrate(blueTeam.blueWinrate) - winrate(redTeam.redWinrate)) * 0.12,
    championMastery: mastery(blueAssigned) - mastery(redAssigned) + banValue,
    synergy: compositionValue(bluePicks, blueCompScores) - compositionValue(redPicks, redCompScores),
    matchup: matchupValue(bluePicks, redPicks),
    fearlessResilience: resilience(blueTeam, locked, state.gameNumber) - resilience(redTeam, locked, state.gameNumber),
  };
  const blueWinProb = clamp(50 + Object.values(factorBreakdown).reduce((sum, value) => sum + value, 0), 22, 78);
  const [blueAdPct, blueApPct] = damageSplit(bluePicks);
  const [redAdPct, redApPct] = damageSplit(redPicks);
  return {
    blueWinProb,
    redWinProb: 100 - blueWinProb,
    blueCompScores,
    redCompScores,
    factorBreakdown,
    damageSplit: { blueAdPct, blueApPct, redAdPct, redApPct },
  };
}