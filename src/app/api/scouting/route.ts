import { stat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { champions } from '@/data/champions';
import { demoTeams } from '@/data/demoDataset';
import type { ChampionPoolEntry, Role, ScoutingApiResponse, TeamScoutingProfile } from '@/lib/draft/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const runtime = 'nodejs';

type RecordValue = Record<string, unknown>;

const record = (value: unknown): RecordValue | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as RecordValue
    : null;
const text = (value: unknown): string => typeof value === 'string' ? value.trim() : '';
const number = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const percent = (value: unknown, fallback: number): number =>
  Math.max(0, Math.min(100, number(value, fallback)));
const key = (value: string): string => value.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');

const championIds = new Map<string, string>();
const championRoles = new Map(champions.map((champion) => [champion.id, champion.primaryRole]));
for (const champion of champions) {
  for (const name of [champion.id, champion.name, champion.ddragonKey]) {
    championIds.set(key(name), champion.id);
  }
}
const championAliases: Record<string, string> = {
  monkeyking: 'wukong',
  nunu: 'nunuandwillump',
  nunuwillump: 'nunuandwillump',
  renata: 'renataglasc',
  belveth: 'belveth',
  chogath: 'chogath',
  kogmaw: 'kogmaw',
};

function championId(value: unknown): string {
  const name = text(value);
  if (!name) return '';
  const normalized = key(name);
  return championIds.get(normalized) ?? championIds.get(championAliases[normalized]) ?? normalized;
}

function championList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => championId(record(item)?.champion ?? item)).filter(Boolean);
}

const teamAliases: Record<string, string> = {
  c9: 'cloud9', cloud9kia: 'cloud9',
  tl: 'teamliquid', teamliquidhonda: 'teamliquid',
  fly: 'flyquest',
  geng: 'geng', gengesports: 'geng',
};
const teamKey = (value: string): string => teamAliases[key(value)] ?? key(value);

function matchDemoTeam(team: RecordValue): TeamScoutingProfile | undefined {
  const candidates = [text(team.id), text(team.name), text(team.shortCode)].filter(Boolean).map(teamKey);
  return demoTeams.find((demo) => candidates.includes(teamKey(demo.id)) || candidates.includes(teamKey(demo.name)));
}

const roles: Role[] = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];
function role(value: unknown): Role | undefined {
  const name = key(text(value));
  const aliases: Record<string, Role> = {
    top: 'Top', jungle: 'Jungle', jungler: 'Jungle', jg: 'Jungle',
    mid: 'Mid', middle: 'Mid', bot: 'Bot', bottom: 'Bot', adc: 'Bot',
    support: 'Support', sup: 'Support',
  };
  return aliases[name];
}

function assignRoles(players: { name: string; suppliedRole: Role | undefined; championPool: ChampionPoolEntry[] }[]): Role[] {
  const votes = players.flatMap((player, index) => {
    const weights = new Map<Role, number>();
    for (const pick of player.championPool) {
      const primaryRole = championRoles.get(pick.championId);
      if (primaryRole) weights.set(primaryRole, (weights.get(primaryRole) ?? 0) + pick.games);
    }
    return roles.map((playerRole) => ({ index, role: playerRole, weight: weights.get(playerRole) ?? 0 }));
  }).filter((vote) => vote.weight > 0).sort((a, b) => b.weight - a.weight);

  const assigned: (Role | undefined)[] = players.map(() => undefined);
  const used = new Set<Role>();
  for (const vote of votes) {
    if (!assigned[vote.index] && !used.has(vote.role)) {
      assigned[vote.index] = vote.role;
      used.add(vote.role);
    }
  }
  return players.map((player, index) => {
    const chosen = assigned[index] ??
      (player.suppliedRole && !used.has(player.suppliedRole) ? player.suppliedRole : undefined) ??
      roles.find((candidate) => !used.has(candidate)) ?? player.suppliedRole ?? roles[index % roles.length];
    used.add(chosen);
    return chosen;
  });
}

function profile(team: RecordValue): TeamScoutingProfile {
  const name = text(team.name);
  const matched = matchDemoTeam(team);
  const sampleSize = Math.max(0, number(team.sampleGames, 0));
  const roster = Array.isArray(team.roster) ? team.roster : Array.isArray(team.players) ? team.players : [];
  const pathing = record(team.junglePathing) ?? {};
  const objectives = record(team.objectiveControl) ?? {};
  const topSidePct = percent(pathing.topSidePct, 50);
  const suppliedCurve = Array.isArray(team.goldDiffCurve) ? team.goldDiffCurve : [];
  const curve = suppliedCurve.flatMap((entry) => {
    const point = record(entry);
    if (!point || typeof point.minute !== 'number' || !Number.isFinite(point.minute) ||
        typeof point.goldDiff !== 'number' || !Number.isFinite(point.goldDiff)) return [];
    return [{ minute: point.minute, goldDiff: point.goldDiff }];
  });
  const players = roster.flatMap((entry) => {
    const player = record(entry);
    if (!player || !text(player.name)) return [];
    const pool = Array.isArray(player.championPool) ? player.championPool : [];
    return [{
      name: text(player.name),
      suppliedRole: role(player.role),
      championPool: pool.flatMap((entry) => {
        const pick = record(entry);
        if (!pick) return [];
        const id = championId(pick.championId ?? pick.champion);
        return id ? [{ championId: id, games: Math.max(0, number(pick.games, 0)), winrate: percent(pick.winrate, 50) }] : [];
      }),
    }];
  });
  const playerRoles = assignRoles(players);
  const blueWinrate = percent(team.blueWinrate, 50);
  const redWinrate = percent(team.redWinrate, 50);
  const strength = ((blueWinrate + redWinrate) / 2 - 50) / 10;
  const baseline = [0, -60, 40, 120, 60, 180, 120];
  const scale = [0, 80, 180, 320, 480, 650, 800];
  const fallbackCurve = matched?.goldDiffCurve.filter((point) => point.minute <= 30) ??
    baseline.map((goldDiff, index) => ({ minute: index * 5, goldDiff: Math.round(goldDiff + strength * scale[index]) }));
  const duration = number(objectives.avgGameDurationMin, 0);

  return {
    id: matched?.id ?? (text(team.id) || key(name) || name),
    name,
    players: players.map((player, index) => ({ name: player.name, role: playerRoles[index], championPool: player.championPool })),
    blueWinrate,
    redWinrate,
    fearlessEarlyWinrate: percent(team.fearlessEarlyWinrate, 50),
    fearlessDeepWinrate: percent(team.fearlessDeepWinrate, 50),
    firstPickPriorities: championList(team.firstPickPriorities ?? team.priorityPicks),
    priorityBans: championList(team.priorityBans),
    fearlessG12Top: championList(team.fearlessG12Top),
    fearlessG35Top: championList(team.fearlessG35Top),
    goldDiffCurve: curve.some((point) => point.goldDiff !== 0) ? curve : fallbackCurve,
    objectiveControl: {
      voidgrubPct: percent(objectives.voidgrubPct ?? pathing.voidgrubControlPct, 0),
      firstDrakePct: percent(objectives.firstDrakePct ?? pathing.firstDrakeControlPct, 0),
      heraldPct: percent(objectives.heraldPct, matched?.objectiveControl.heraldPct ?? 50),
      baronPct: percent(objectives.baronPct, matched?.objectiveControl.baronPct ?? 50),
      avgGameDurationMin: duration > 0 ? duration : matched?.objectiveControl.avgGameDurationMin ?? 31.5,
    },
    junglePathing: {
      topSidePct,
      botSidePct: percent(pathing.botSidePct, 100 - topSidePct),
      preferredFirstClear: text(pathing.preferredFirstClear) || 'Unknown',
    },
    howToWin: Array.isArray(team.howToWin) ? team.howToWin.flatMap((entry) => {
      const insight = record(entry);
      if (!insight || !text(insight.title)) return [];
      const description = text(insight.description) || [text(insight.metric), text(insight.recommendation)].filter(Boolean).join(' — ');
      return description ? [{ title: text(insight.title), description, sampleSize: Math.max(0, number(insight.sampleSize, sampleSize)) }] : [];
    }) : [],
  };
}

function parseCache(value: unknown): { teams: TeamScoutingProfile[]; meta: ScoutingApiResponse['gridMeta'] } | null {
  const data = record(value);
  if (!data || (data.source !== undefined && data.source !== 'grid-local') || !Array.isArray(data.teams) || data.teams.length === 0) return null;
  const teams = data.teams.map(record);
  if (teams.some((team) => !team || !text(team.name))) return null;

  let meta: ScoutingApiResponse['gridMeta'] = null;
  if ((data.generatedAt !== undefined && data.generatedAt !== null && typeof data.generatedAt !== 'string') ||
      (data.totalValidGames !== undefined && (typeof data.totalValidGames !== 'number' || !Number.isFinite(data.totalValidGames) || data.totalValidGames < 0)) ||
      (data.zstStreamsParsed !== undefined && (typeof data.zstStreamsParsed !== 'number' || !Number.isFinite(data.zstStreamsParsed) || data.zstStreamsParsed < 0))) return null;
  if (data.totalValidGames !== undefined && data.zstStreamsParsed !== undefined) {
    meta = { generatedAt: text(data.generatedAt) || null, totalValidGames: number(data.totalValidGames, 0), zstStreamsParsed: number(data.zstStreamsParsed, 0) };
  }
  return { teams: teams.map((team) => profile(team!)), meta };
}

export async function GET(request: Request): Promise<Response> {
  const cachePath = path.join(process.cwd(), '.local-grid-cache', 'scouting.json');
  let gridCacheAvailable = false;
  let cache: ReturnType<typeof parseCache> = null;
  try {
    gridCacheAvailable = (await stat(cachePath)).isFile();
    if (gridCacheAvailable) cache = parseCache(JSON.parse(await readFile(cachePath, 'utf8')));
  } catch {
    // Missing, unreadable, or invalid local data must never prevent demo mode.
  }

  const requestedGrid = new URL(request.url).searchParams.get('mode') === 'grid-local';
  const useGrid = requestedGrid && cache !== null;
  const response: ScoutingApiResponse = {
    activeMode: useGrid ? 'grid-local' : 'demo',
    gridCacheAvailable: gridCacheAvailable && cache !== null,
    gridMeta: cache?.meta ?? null,
    teams: useGrid && cache ? cache.teams : demoTeams,
  };
  return Response.json(response, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
}