import { describe, expect, it } from 'vitest';
import { champions, getChampionIconUrl } from '../../../data/champions';
import { demoTeams } from '../../../data/demoDataset';
import {
  advanceToNextGame,
  applyDraftAction,
  computePoolAttrition,
  createInitialDraftState,
  createSimulatedBo5Game4,
  getAvailableChampions,
  getFearlessLockedChampions,
  NO_BAN,
  swapSides,
  undoDraftAction,
} from '../fearlessEngine';
import { evaluateDraftWinrate } from '../winrateEngine';
import { getDraftRecommendations } from '../copilotEngine';
import type { DraftState, Role } from '../types';

const roles: Role[] = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];
const [c9, flyquest] = demoTeams;

function finishDraft(initial: DraftState): DraftState {
  let state = initial;
  while (state.currentStep < 20) {
    state = applyDraftAction(state, getAvailableChampions(state)[0].id);
  }
  return state;
}

describe('Fearless draft state machine', () => {
  it('executes all 20 actions in competitive order without mutating earlier states', () => {
    let state = createInitialDraftState('Bo5', c9.id, flyquest.id);
    const original = state;
    const sequence = [
      'blue ban', 'red ban', 'blue ban', 'red ban', 'blue ban', 'red ban',
      'blue pick', 'red pick', 'red pick', 'blue pick', 'blue pick', 'red pick',
      'red ban', 'blue ban', 'red ban', 'blue ban',
      'red pick', 'blue pick', 'blue pick', 'red pick',
    ];
    for (const [index, expected] of sequence.entries()) {
      expect(`${state.steps[index].side} ${state.steps[index].actionType}`).toBe(expected);
      const champion = getAvailableChampions(state)[0];
      const previous = state;
      state = applyDraftAction(state, champion.id);
      expect(previous.currentStep).toBe(index);
      expect(previous.steps[index].championId).toBeUndefined();
      expect(state.currentStep).toBe(index + 1);
      expect(state.steps[index].championId).toBe(champion.id);
      expect(() => applyDraftAction(state, champion.id)).toThrow();
    }
    expect(original.currentStep).toBe(0);
    expect(state.steps.filter((step) => step.actionType === 'pick' && step.side === 'blue')).toHaveLength(5);
    expect(state.steps.filter((step) => step.actionType === 'pick' && step.side === 'red')).toHaveLength(5);
    expect(() => applyDraftAction(state, champions[55].id)).toThrow();
    expect(() => applyDraftAction(original, 'not-a-champion')).toThrow();
  });

  it('locks only previous picks across games and rejects a locked champion', () => {
    const finished = finishDraft(createInitialDraftState('Bo5', c9.id, flyquest.id));
    const picks = finished.steps.filter((step) => step.actionType === 'pick').map((step) => step.championId!);
    const bans = finished.steps.filter((step) => step.actionType === 'ban').map((step) => step.championId!);
    const next = advanceToNextGame(finished, 'blue');
    const locked = getFearlessLockedChampions(next.completedGames);
    expect(next.gameNumber).toBe(2);
    expect(next.currentStep).toBe(0);
    expect(locked.size).toBe(10);
    picks.forEach((id) => expect(locked.has(id)).toBe(true));
    bans.forEach((id) => expect(locked.has(id)).toBe(false));
    expect(() => applyDraftAction(next, picks[0])).toThrow();
    expect(getAvailableChampions(next).some((champion) => champion.id === picks[0])).toBe(false);
    expect(getAvailableChampions(next).some((champion) => champion.id === bans[0])).toBe(true);
    expect(() => advanceToNextGame(next, 'blue')).toThrow();
  });

  it('undoes one action and permits side swaps only before a draft begins', () => {
    const initial = createInitialDraftState('Bo3', c9.id, flyquest.id);
    const swapped = swapSides(initial);
    expect(swapped.blueTeamId).toBe(flyquest.id);
    expect(swapped.redTeamId).toBe(c9.id);
    expect(initial.blueTeamId).toBe(c9.id);
    const drafted = applyDraftAction(swapped, champions[0].id);
    expect(() => swapSides(drafted)).toThrow();
    const undone = undoDraftAction(drafted);
    expect(undone.currentStep).toBe(0);
    expect(undone.steps[0].championId).toBeUndefined();
    expect(getAvailableChampions(undone).some((champion) => champion.id === champions[0].id)).toBe(true);
    expect(drafted.steps[0].championId).toBe(champions[0].id);
  });

  it('filters the available pool by role and case-insensitive name or key', () => {
    const state = createInitialDraftState();
    const roleChampions = getAvailableChampions(state, 'Jungle');
    expect(roleChampions.length).toBeGreaterThan(0);
    expect(roleChampions.every((champion) => champion.primaryRole === 'Jungle' || champion.secondaryRoles.includes('Jungle'))).toBe(true);
    expect(getAvailableChampions(state, undefined, 'lee sin').map((champion) => champion.id)).toContain('LeeSin');
    expect(getAvailableChampions(state, undefined, 'no-such-champion')).toHaveLength(0);
  });

  it('stages a legal 2–1 Game 4 with 30 distinct Fearless locks', () => {
    const state = createSimulatedBo5Game4(c9, flyquest);
    const locked = getFearlessLockedChampions(state.completedGames);
    expect(state.gameNumber).toBe(4);
    expect(state.format).toBe('Bo5');
    expect(state.completedGames).toHaveLength(3);
    expect(locked.size).toBe(30);
    expect(state.currentStep).toBe(10);
    expect(state.steps.filter((step) => step.championId)).toHaveLength(10);
    expect(state.steps.filter((step) => step.championId).every((step) => !locked.has(step.championId!))).toBe(true);
    const victories = state.completedGames.map((game) => game.winnerSide === 'blue' ? game.blueTeamId : game.redTeamId);
    expect([victories.filter((id) => id === c9.id).length, victories.filter((id) => id === flyquest.id).length].sort()).toEqual([1, 2]);
    expect(() => applyDraftAction(state, [...locked][0])).toThrow();
  });

  it('counts unique locked and remaining player pool entries by role', () => {
    const pool = c9.players[0].championPool;
    const locked = new Set([pool[0].championId, 'not-in-pool']);
    const attrition = computePoolAttrition(c9, locked);
    expect(attrition.map((entry) => entry.role)).toEqual(roles);
    const entry = attrition.find((item) => item.role === c9.players[0].role)!;
    expect(entry.total).toBe(new Set(pool.map((item) => item.championId)).size);
    expect(entry.locked).toBe(1);
    expect(entry.remaining).toBe(entry.total - 1);
    expect(entry.availableChampions).not.toContain(pool[0].championId);
  });

  it('can finish Game 5 with 40 locks by forfeiting bans, but cannot forfeit picks', () => {
    let state = createInitialDraftState('Bo5', c9.id, flyquest.id);
    for (const winner of ['blue', 'red', 'blue', 'red'] as const) {
      state = advanceToNextGame(finishDraft(state), winner);
    }
    expect(state.gameNumber).toBe(5);
    expect(getFearlessLockedChampions(state.completedGames).size).toBe(40);
    while (state.currentStep < 20) {
      if (state.steps[state.currentStep].actionType === 'ban') {
        state = applyDraftAction(state, NO_BAN);
      } else {
        expect(() => applyDraftAction(state, NO_BAN)).toThrow();
        state = applyDraftAction(state, getAvailableChampions(state)[0].id);
      }
    }
    expect(state.steps.filter((step) => step.actionType === 'pick' && step.championId !== NO_BAN)).toHaveLength(10);
    expect(() => advanceToNextGame(state, 'blue')).toThrow();
  });

  it('does not advance an already-decided series', () => {
    let state = createInitialDraftState('Bo3', c9.id, flyquest.id);
    state = advanceToNextGame(finishDraft(state), 'blue');
    const finished = finishDraft(state);
    expect(() => advanceToNextGame(finished, 'blue')).toThrow();
  });

  it('counts wins by team across side swaps and restores forfeited bans on undo', () => {
    let state = createInitialDraftState('Bo3', c9.id, flyquest.id);
    state = applyDraftAction(state, NO_BAN);
    expect(undoDraftAction(state).steps[0].championId).toBeUndefined();
    state = advanceToNextGame(finishDraft(state), 'blue');
    state = swapSides(state);
    expect(() => advanceToNextGame(finishDraft(state), 'red')).toThrow();
    expect(advanceToNextGame(finishDraft(state), 'blue').gameNumber).toBe(3);
  });

  it('deduplicates role pools and reports empty roles', () => {
    const player = c9.players[0];
    const team = { ...c9, players: [player, { ...player, championPool: [player.championPool[0]] }] };
    const attrition = computePoolAttrition(team, new Set([player.championPool[0].championId]));
    expect(attrition[0].total).toBe(new Set(player.championPool.map((entry) => entry.championId)).size);
    expect(attrition[0].locked).toBe(1);
    expect(attrition[1]).toEqual({ role: 'Jungle', total: 0, locked: 0, remaining: 0, availableChampions: [] });
  });

  it('creates simulated historical picks from role-compatible champions', () => {
    const state = createSimulatedBo5Game4(c9, flyquest);
    for (const game of state.completedGames) {
      for (const picks of [game.bluePicks, game.redPicks]) {
        expect(picks).toHaveLength(5);
        picks.forEach((id, index) => {
          const champion = champions.find((item) => item.id === id)!;
          expect(champion.primaryRole === roles[index] || champion.secondaryRoles.includes(roles[index])).toBe(true);
        });
      }
    }
  });
});

describe('winrate and copilot', () => {
  it('is deterministic, bounded, complementary, and finite for empty and partial drafts', () => {
    const states = [createInitialDraftState(), createSimulatedBo5Game4(c9, flyquest)];
    for (const state of states) {
      const evaluation = evaluateDraftWinrate(state, c9, flyquest);
      expect(evaluateDraftWinrate(state, c9, flyquest)).toEqual(evaluation);
      expect(evaluation.blueWinProb).toBeGreaterThanOrEqual(22);
      expect(evaluation.blueWinProb).toBeLessThanOrEqual(78);
      expect(evaluation.blueWinProb + evaluation.redWinProb).toBeCloseTo(100, 8);
      for (const value of Object.values(evaluation.factorBreakdown)) expect(Number.isFinite(value)).toBe(true);
      for (const value of Object.values(evaluation.blueCompScores)) expect(Number.isFinite(value)).toBe(true);
      expect(evaluation.damageSplit.blueAdPct + evaluation.damageSplit.blueApPct).toBeCloseTo(100, 8);
      expect(evaluation.damageSplit.redAdPct + evaluation.damageSplit.redApPct).toBeCloseTo(100, 8);
    }
  });

  it('recommends valid top actions and reports exact simulated acting-side deltas', () => {
    const base = createSimulatedBo5Game4(c9, flyquest);
    const states = [createInitialDraftState('Bo5', c9.id, flyquest.id), base, applyDraftAction(base, getAvailableChampions(base)[0].id)];
    for (const state of states) {
      const side = state.steps[state.currentStep].side;
      const before = evaluateDraftWinrate(state, c9, flyquest);
      const available = new Set(getAvailableChampions(state).map((champion) => champion.id));
      const recommendations = getDraftRecommendations(state, c9, flyquest);
      expect(recommendations).toHaveLength(3);
      expect(new Set(recommendations.map((item) => item.championId)).size).toBe(3);
      for (const recommendation of recommendations) {
        expect(available.has(recommendation.championId)).toBe(true);
        expect(recommendation.actionType).toBe(state.steps[state.currentStep].actionType);
        expect(roles).toContain(recommendation.targetRole);
        expect(recommendation.rationale.length).toBeGreaterThan(15);
        const after = evaluateDraftWinrate(applyDraftAction(state, recommendation.championId), c9, flyquest);
        const delta = side === 'blue' ? after.blueWinProb - before.blueWinProb : after.redWinProb - before.redWinProb;
        expect(recommendation.winrateDelta).toBeCloseTo(delta, 8);
      }
      expect(recommendations[0].winrateDelta).toBeGreaterThanOrEqual(recommendations[1].winrateDelta);
    }
    expect(getDraftRecommendations(finishDraft(base), c9, flyquest)).toEqual([]);
    expect(getDraftRecommendations(base, c9, flyquest, 0)).toEqual([]);
  });
});

describe('original benchmark data', () => {
  it('contains 56 unique, role-tagged champions with valid affinities and Riot keys', () => {
    const ids = new Set(champions.map((champion) => champion.id));
    expect(champions.length).toBeGreaterThanOrEqual(56);
    expect(ids.size).toBe(champions.length);
    for (const champion of champions) {
      expect(champion.id).toBe(champion.ddragonKey);
      expect(roles).toContain(champion.primaryRole);
      for (const rating of ['early', 'mid', 'late', 'engage', 'objective', 'teamfight'] as const) {
        expect(champion[rating]).toBeGreaterThanOrEqual(1);
        expect(champion[rating]).toBeLessThanOrEqual(10);
      }
      for (const id of [...champion.counters, ...champion.synergies]) expect(ids.has(id)).toBe(true);
    }
    for (const key of ['KSante', 'LeeSin', 'JarvanIV', 'Renata', 'Kaisa', 'TwistedFate', 'AurelionSol', 'MonkeyKing']) expect(ids.has(key)).toBe(true);
    expect(getChampionIconUrl('KSante')).toMatch(/^https:\/\/ddragon\.leagueoflegends\.com\/cdn\/[^/]+\/img\/champion\/KSante\.png$/);
  });

  it('has five complete teams with role-matched pools, curves and sample-backed insights', () => {
    expect(demoTeams.map((team) => team.name)).toEqual(['Cloud9 Kia', 'FlyQuest', 'Team Liquid', 'T1', 'Gen.G']);
    for (const team of demoTeams) {
      expect(team.players.map((player) => player.role).sort()).toEqual([...roles].sort());
      const minutes = team.goldDiffCurve.map((point) => point.minute);
      for (const checkpoint of [0, 5, 10, 15, 20, 25, 30]) expect(minutes).toContain(checkpoint);
      expect(minutes.every((m, idx) => idx === 0 || m > minutes[idx - 1])).toBe(true);
      expect(team.howToWin).toHaveLength(3);
      for (const insight of team.howToWin) expect(insight.sampleSize).toBeGreaterThan(0);
      for (const player of team.players) {
        expect(player.championPool.length).toBeGreaterThan(0);
        for (const pick of player.championPool) {
          const champion = champions.find((item) => item.id === pick.championId);
          expect(champion, `${team.name} ${player.name}: ${pick.championId}`).toBeDefined();
          expect(champion!.primaryRole === player.role || champion!.secondaryRoles.includes(player.role)).toBe(true);
          expect(pick.games).toBeGreaterThan(0);
          expect(pick.winrate).toBeGreaterThanOrEqual(0);
          expect(pick.winrate).toBeLessThanOrEqual(100);
        }
      }
      for (const id of [...team.firstPickPriorities, ...team.priorityBans, ...team.fearlessG12Top, ...team.fearlessG35Top]) {
        expect(champions.some((champion) => champion.id === id)).toBe(true);
      }
    }
  });
});