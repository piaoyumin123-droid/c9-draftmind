import { getAvailableChampions, applyDraftAction } from './fearlessEngine';
import { assignDraftRoles, completedDraftSteps, evaluateDraftWinrate, getDraftPicks, previousPickIds } from './winrateEngine';
import type { Champion, CopilotRecommendation, DraftState, PlayerProfile, Role, TeamScoutingProfile } from './types';

function bestPoolPlayer(team: TeamScoutingProfile, champion: Champion): PlayerProfile | undefined {
  return team.players
    .filter((player) => player.championPool.some((entry) => entry.championId === champion.ddragonKey))
    .slice()
    .sort((a, b) => {
      const aGames = a.championPool.find((entry) => entry.championId === champion.ddragonKey)!.games;
      const bGames = b.championPool.find((entry) => entry.championId === champion.ddragonKey)!.games;
      return bGames - aGames;
    })[0];
}

function availablePoolDepth(player: PlayerProfile, unavailable: Set<string>): { remaining: number; total: number } {
  const pool = new Set(player.championPool.map((entry) => entry.championId));
  return { total: pool.size, remaining: [...pool].filter((id) => !unavailable.has(id)).length };
}

export function getDraftRecommendations(
  state: DraftState,
  blueTeam: TeamScoutingProfile,
  redTeam: TeamScoutingProfile,
  limit = 3,
): CopilotRecommendation[] {
  if (!Number.isFinite(limit) || limit < 1 || !Number.isInteger(state.currentStep)
    || state.currentStep < 0 || state.currentStep >= 20 || state.currentStep >= state.steps.length) return [];
  const step = state.steps[state.currentStep];
  if (!step) return [];
  const ownTeam = step.side === 'blue' ? blueTeam : redTeam;
  const opposingTeam = step.side === 'blue' ? redTeam : blueTeam;
  const ownPicks = getDraftPicks(state, step.side);
  const opposingPicks = getDraftPicks(state, step.side === 'blue' ? 'red' : 'blue');
  const before = evaluateDraftWinrate(state, blueTeam, redTeam);
  const unavailable = previousPickIds(state);
  for (const completed of completedDraftSteps(state)) {
    if (completed.championId !== undefined) unavailable.add(completed.championId);
  }
  const direction = step.side === 'blue' ? 1 : -1;

  const recommendations = getAvailableChampions(state)
    .filter((champion) => !unavailable.has(champion.ddragonKey))
    .map((champion): CopilotRecommendation => {
      const next = applyDraftAction(state, champion.ddragonKey);
      const after = evaluateDraftWinrate(next, blueTeam, redTeam);
      const delta = step.side === 'blue'
        ? after.blueWinProb - before.blueWinProb
        : after.redWinProb - before.redWinProb;
      const assigned = step.actionType === 'pick'
        ? assignDraftRoles([...ownPicks, champion], ownTeam).find((pick) => pick.champion.ddragonKey === champion.ddragonKey)
        : undefined;
      const player = step.actionType === 'pick' ? assigned?.player : bestPoolPlayer(opposingTeam, champion);
      const targetRole: Role = assigned?.role ?? player?.role ?? champion.primaryRole;
      const entry = player?.championPool.find((item) => item.championId === champion.ddragonKey);
      const tags: string[] = [];
      const reasons: string[] = [];

      if (step.actionType === 'ban') {
        tags.push('Target ban');
        if (player && entry) {
          tags.push('Pool denial');
          reasons.push(`Deny ${player.name}'s ${targetRole} ${champion.name} (${entry.games} games, ${entry.winrate}% win rate)`);
        } else {
          reasons.push(`Remove ${champion.name} from the opposing ${targetRole} options`);
        }
      } else {
        tags.push(`${targetRole} pick`);
        if (player && entry && entry.games > 0) {
          tags.push('Player mastery');
          reasons.push(`${player.name} has ${entry.games} games on ${champion.name} at ${entry.winrate}% win rate`);
        }
        const synergy = ownPicks.find((ally) => champion.synergies.includes(ally.ddragonKey)
          || ally.synergies.includes(champion.ddragonKey));
        if (synergy && direction * (after.factorBreakdown.synergy - before.factorBreakdown.synergy) > 0) {
          tags.push('Synergy');
          reasons.push(`pairs with ${synergy.name}`);
        }
        const counter = opposingPicks.find((opponent) => champion.counters.includes(opponent.ddragonKey));
        if (counter && direction * (after.factorBreakdown.matchup - before.factorBreakdown.matchup) > 0) {
          tags.push('Counter matchup');
          reasons.push(`counters ${counter.name}`);
        }
        if (direction * (after.factorBreakdown.synergy - before.factorBreakdown.synergy) > 0 && !synergy) {
          tags.push('Composition');
          reasons.push(`contributes ${champion.early}/${champion.mid}/${champion.late} early/mid/late scaling`);
        }
        if (!reasons.length) reasons.push(`${champion.name} covers ${targetRole} with ${champion.damageType} damage`);
      }

      if (player) {
        const depth = availablePoolDepth(player, unavailable);
        const locked = availablePoolDepth(player, previousPickIds(state));
        if (step.actionType === 'ban' && entry && depth.remaining > 0) {
          tags.push('Pool pressure');
          reasons.push(`leaves ${depth.remaining - 1} of ${depth.total} scouted ${targetRole} options available`);
        } else if (step.actionType === 'pick' && locked.remaining < locked.total) {
          tags.push('Fearless pivot');
          reasons.push(`${locked.total - locked.remaining} of ${locked.total} scouted ${targetRole} options are Fearless-locked`);
        }
      }
      return {
        championId: champion.ddragonKey,
        actionType: step.actionType,
        targetRole,
        winrateDelta: delta,
        tacticalTags: tags,
        rationale: `${reasons.join('; ')}.`,
      };
    });
  return recommendations.sort((a, b) => b.winrateDelta - a.winrateDelta || a.championId.localeCompare(b.championId))
    .slice(0, Math.min(Math.floor(limit), recommendations.length));
}