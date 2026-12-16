export type Role = 'Top' | 'Jungle' | 'Mid' | 'Bot' | 'Support';
export type Side = 'blue' | 'red';
export type DraftActionType = 'ban' | 'pick';
export type SeriesFormat = 'Bo3' | 'Bo5';
export type DamageType = 'AD' | 'AP' | 'Mixed';

export interface Champion {
  id: string;
  name: string;
  ddragonKey: string;
  primaryRole: Role;
  secondaryRoles: Role[];
  damageType: DamageType;
  compTags: string[];
  early: number;
  mid: number;
  late: number;
  engage: number;
  objective: number;
  teamfight: number;
  counters: string[];
  synergies: string[];
}

export interface DraftStep {
  side: Side;
  actionType: DraftActionType;
  championId?: string;
}

export interface CompletedGameRecord {
  gameNumber: number;
  blueTeamId: string;
  redTeamId: string;
  bluePicks: string[];
  redPicks: string[];
  winnerSide: Side;
}

export interface DraftState {
  format: SeriesFormat;
  gameNumber: number;
  blueTeamId: string;
  redTeamId: string;
  completedGames: CompletedGameRecord[];
  steps: DraftStep[];
  currentStep: number;
}

export interface CompScores {
  early: number;
  mid: number;
  late: number;
  teamfight: number;
  objective: number;
  engage: number;
}

export interface WinrateEvaluation {
  blueWinProb: number;
  redWinProb: number;
  blueCompScores: CompScores;
  redCompScores: CompScores;
  factorBreakdown: {
    baseTeamSide: number;
    championMastery: number;
    synergy: number;
    matchup: number;
    fearlessResilience: number;
  };
  damageSplit: {
    blueAdPct: number;
    blueApPct: number;
    redAdPct: number;
    redApPct: number;
  };
}

export interface CopilotRecommendation {
  championId: string;
  actionType: DraftActionType;
  targetRole: Role;
  winrateDelta: number;
  tacticalTags: string[];
  rationale: string;
}

export interface ChampionPoolEntry {
  championId: string;
  games: number;
  winrate: number;
}

export interface PlayerProfile {
  name: string;
  role: Role;
  championPool: ChampionPoolEntry[];
}

export interface MacroTimelinePoint {
  minute: number;
  goldDiff: number;
}

export interface ObjectiveSummary {
  voidgrubPct: number;
  firstDrakePct: number;
  heraldPct: number;
  baronPct: number;
  avgGameDurationMin: number;
}

export interface HowToWinInsight {
  title: string;
  description: string;
  sampleSize: number;
}

export interface TeamScoutingProfile {
  id: string;
  name: string;
  players: PlayerProfile[];
  blueWinrate: number;
  redWinrate: number;
  fearlessEarlyWinrate: number;
  fearlessDeepWinrate: number;
  firstPickPriorities: string[];
  priorityBans: string[];
  fearlessG12Top: string[];
  fearlessG35Top: string[];
  goldDiffCurve: MacroTimelinePoint[];
  objectiveControl: ObjectiveSummary;
  junglePathing: {
    topSidePct: number;
    botSidePct: number;
    preferredFirstClear: string;
  };
  howToWin: HowToWinInsight[];
}

export interface PoolAttrition {
  role: Role;
  total: number;
  locked: number;
  remaining: number;
  availableChampions: string[];
}

export interface ScoutingApiResponse {
  activeMode: 'demo' | 'grid-local';
  gridCacheAvailable: boolean;
  gridMeta: { generatedAt: string | null; totalValidGames: number; zstStreamsParsed: number } | null;
  teams: TeamScoutingProfile[];
}