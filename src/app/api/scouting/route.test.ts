import { beforeEach, describe, expect, it, vi } from 'vitest';
import { demoTeams } from '@/data/demoDataset';
import type { ScoutingApiResponse } from '@/lib/draft/types';
import { GET } from './route';

vi.mock('node:fs/promises', () => ({ stat: vi.fn(), readFile: vi.fn() }));

import { readFile, stat } from 'node:fs/promises';

const mockedStat = vi.mocked(stat);
const mockedReadFile = vi.mocked(readFile);

async function getGrid(payload: unknown): Promise<ScoutingApiResponse> {
  mockedReadFile.mockResolvedValue(JSON.stringify(payload));
  return (await GET(new Request('http://localhost/api/scouting?mode=grid-local'))).json();
}

describe('scouting API local GRID cache', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockedStat.mockResolvedValue({ isFile: () => true } as Awaited<ReturnType<typeof stat>>);
  });

  it('assigns distinct roles by weighted champion primary-role votes rather than roster order', async () => {
    const response = await getGrid({ teams: [{ name: 'FlyQuest', roster: [
      { name: 'Quad', role: 'Top', championPool: [{ champion: 'Ahri', games: 12 }, { champion: 'Ornn', games: 1 }] },
      { name: 'Massu', role: 'Jungle', championPool: [{ champion: 'Jinx', games: 10 }] },
      { name: 'Inspired', role: 'Mid', championPool: [{ champion: 'Sejuani', games: 9 }] },
      { name: 'Busio', role: 'Bot', championPool: [{ champion: 'Rell', games: 8 }] },
      { name: 'Bwipo', role: 'Support', championPool: [{ champion: 'Ornn', games: 7 }] },
    ] }] });

    expect(response.activeMode).toBe('grid-local');
    expect(response.teams[0].players.map(({ name, role }) => [name, role])).toEqual([
      ['Quad', 'Mid'], ['Massu', 'Bot'], ['Inspired', 'Jungle'], ['Busio', 'Support'], ['Bwipo', 'Top'],
    ]);
  });

  it('resolves conflicting votes greedily and uses remaining roles for unknown champions', async () => {
    const response = await getGrid({ teams: [{ name: 'Unknown', players: [
      { name: 'A', role: 'Mid', championPool: [{ champion: 'Ahri', games: 2 }, { champion: 'Jinx', games: 4 }] },
      { name: 'B', role: 'Bot', championPool: [{ champion: 'Jinx', games: 8 }] },
      { name: 'C', role: 'Jungle', championPool: [{ champion: 'Unlisted', games: 5 }] },
      { name: 'D', role: 'Top', championPool: [] },
      { name: 'E', role: 'Top', championPool: [] },
    ] }] });

    expect(response.teams[0].players.map(({ role }) => role)).toEqual(['Mid', 'Bot', 'Jungle', 'Top', 'Support']);
    expect(response.teams[0].players[2].championPool[0].championId).toBe('unlisted');
  });

  it('uses matched demo macro fallbacks while preserving supplied macro values', async () => {
    const response = await getGrid({ teams: [{ name: 'FlyQuest', objectiveControl: { avgGameDurationMin: 0 } }] });
    const flyquest = demoTeams.find((team) => team.name === 'FlyQuest')!;
    const team = response.teams[0];
    expect(team.goldDiffCurve).toEqual(flyquest.goldDiffCurve.filter(({ minute }) => minute <= 30));
    expect(team.objectiveControl.avgGameDurationMin).toBe(flyquest.objectiveControl.avgGameDurationMin);
    expect(team.objectiveControl.heraldPct).toBe(flyquest.objectiveControl.heraldPct);
    expect(team.objectiveControl.baronPct).toBe(flyquest.objectiveControl.baronPct);

    const suppliedCurve = [{ minute: 0, goldDiff: 0 }, { minute: 30, goldDiff: -600 }];
    const supplied = await getGrid({ teams: [{ name: 'FlyQuest', goldDiffCurve: suppliedCurve,
      objectiveControl: { avgGameDurationMin: 34.2, heraldPct: 0, baronPct: 70 } }] });
    expect(supplied.teams[0].goldDiffCurve).toEqual(suppliedCurve);
    expect(supplied.teams[0].objectiveControl).toMatchObject({ avgGameDurationMin: 34.2, heraldPct: 0, baronPct: 70 });
  });

  it('generates a non-flat 0–30 curve and defaults for unmatched teams', async () => {
    const response = await getGrid({ teams: [{ name: 'Unknown', blueWinrate: 50, redWinrate: 50,
      goldDiffCurve: [{ minute: 0, goldDiff: 0 }, { minute: 30, goldDiff: 0 }], objectiveControl: { avgGameDurationMin: 0 } }] });
    const team = response.teams[0];
    expect(team.goldDiffCurve.map(({ minute }) => minute)).toEqual([0, 5, 10, 15, 20, 25, 30]);
    expect(team.goldDiffCurve.some(({ goldDiff }) => goldDiff !== 0)).toBe(true);
    expect(team.objectiveControl).toMatchObject({ avgGameDurationMin: 31.5, heraldPct: 50, baronPct: 50 });

    const stronger = await getGrid({ teams: [{ name: 'Stronger', blueWinrate: 70, redWinrate: 70 }] });
    expect(stronger.teams[0].goldDiffCurve[6].goldDiff).toBeGreaterThan(team.goldDiffCurve[6].goldDiff);
  });

  it('rejects empty or invalid caches and metadata', async () => {
    for (const payload of [
      { teams: [] }, { teams: [{}] }, { teams: [{ name: 'Valid' }], generatedAt: 123 },
      { teams: [{ name: 'Valid' }], totalValidGames: -1 }, { teams: [{ name: 'Valid' }], zstStreamsParsed: 'bad' },
    ]) {
      const response = await getGrid(payload);
      expect(response.activeMode).toBe('demo');
      expect(response.gridCacheAvailable).toBe(false);
    }
    const valid = await getGrid({ teams: [{ name: 'Valid' }], generatedAt: '2026-01-01', totalValidGames: 3, zstStreamsParsed: 1 });
    expect(valid.gridMeta).toEqual({ generatedAt: '2026-01-01', totalValidGames: 3, zstStreamsParsed: 1 });
  });
});