import type { TeamScoutingProfile } from "../lib/draft/types";

// Original fictional benchmark: rosters, statistics and observations are invented,
// not actual player performance or GRID-derived data.
// Intermediate minutes are linearly interpolated from the fictional checkpoints.
function minuteByMinute(points: TeamScoutingProfile["goldDiffCurve"]): TeamScoutingProfile["goldDiffCurve"] {
  return points.flatMap((point, index) => {
    if (index === 0) return [point];
    const previous = points[index - 1];
    const duration = point.minute - previous.minute;
    return Array.from({ length: duration }, (_, offset) => ({
      minute: previous.minute + offset + 1,
      goldDiff: Math.round(previous.goldDiff + (point.goldDiff - previous.goldDiff) * (offset + 1) / duration),
    }));
  });
}

export const demoTeams: TeamScoutingProfile[] = [
  {
    id: "cloud9-kia",
    name: "Cloud9 Kia",
    players: [
      {
        name: "Aster", role: "Top", championPool: [
          { championId: "KSante", games: 12, winrate: 58 },
          { championId: "Renekton", games: 10, winrate: 60 },
          { championId: "Gnar", games: 8, winrate: 63 },
          { championId: "Camille", games: 6, winrate: 50 },
          { championId: "Ornn", games: 5, winrate: 60 },
        ],
      },
      {
        name: "Vector", role: "Jungle", championPool: [
          { championId: "Vi", games: 13, winrate: 62 },
          { championId: "LeeSin", games: 10, winrate: 60 },
          { championId: "Sejuani", games: 9, winrate: 56 },
          { championId: "Viego", games: 7, winrate: 57 },
          { championId: "Poppy", games: 5, winrate: 60 },
        ],
      },
      {
        name: "Meridian", role: "Mid", championPool: [
          { championId: "Ahri", games: 12, winrate: 67 },
          { championId: "Orianna", games: 10, winrate: 60 },
          { championId: "Taliyah", games: 8, winrate: 63 },
          { championId: "Syndra", games: 7, winrate: 57 },
          { championId: "Azir", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Jetstream", role: "Bot", championPool: [
          { championId: "Kaisa", games: 12, winrate: 67 },
          { championId: "Ashe", games: 10, winrate: 60 },
          { championId: "Xayah", games: 8, winrate: 63 },
          { championId: "Ezreal", games: 7, winrate: 57 },
          { championId: "Jinx", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Beacon", role: "Support", championPool: [
          { championId: "Rell", games: 12, winrate: 67 },
          { championId: "Nautilus", games: 10, winrate: 60 },
          { championId: "Rakan", games: 8, winrate: 63 },
          { championId: "Braum", games: 6, winrate: 50 },
          { championId: "Renata", games: 5, winrate: 60 },
        ],
      },
    ],
    blueWinrate: 62, redWinrate: 54,
    fearlessEarlyWinrate: 60, fearlessDeepWinrate: 53,
    firstPickPriorities: ["Ahri", "Vi", "Rell", "Kaisa", "KSante"],
    priorityBans: ["Azir", "Nidalee", "Kalista", "Rumble", "Leblanc"],
    fearlessG12Top: ["KSante", "Vi", "Ahri", "Kaisa", "Rell"],
    fearlessG35Top: ["Camille", "Poppy", "Syndra", "Ezreal", "Renata"],
    goldDiffCurve: minuteByMinute([
      { minute: 0, goldDiff: 0 }, { minute: 5, goldDiff: 120 },
      { minute: 10, goldDiff: 420 }, { minute: 15, goldDiff: 760 },
      { minute: 20, goldDiff: 1050 }, { minute: 25, goldDiff: 1430 },
      { minute: 30, goldDiff: 1720 }, { minute: 35, goldDiff: 1950 },
    ]),
    objectiveControl: { voidgrubPct: 57, firstDrakePct: 61, heraldPct: 55, baronPct: 58, avgGameDurationMin: 31.4 },
    junglePathing: { topSidePct: 42, botSidePct: 58, preferredFirstClear: "Full clear toward bot for early river control" },
    howToWin: [
      { title: "Contest the bot river", description: "In the synthetic sample, C9 secured first drake in 11 of 18 games when allowed an uncontested bot-side clear; ward the exit and move support first.", sampleSize: 18 },
      { title: "Disrupt the pick chain", description: "The fictional Ahri-Vi pairing won 8 of 12 games; deny the setup with early vision and save disengage for the second engage.", sampleSize: 12 },
      { title: "Pressure the deep-series pivot", description: "C9 won 8 of 15 simulated games 3–5; force decisions between its remaining top-side picks rather than spending every ban on bot lane.", sampleSize: 15 },
    ],
  },
  {
    id: "flyquest",
    name: "FlyQuest",
    players: [
      {
        name: "Canopy", role: "Top", championPool: [
          { championId: "Renekton", games: 11, winrate: 64 },
          { championId: "Rumble", games: 10, winrate: 60 },
          { championId: "Gnar", games: 8, winrate: 50 },
          { championId: "Jax", games: 7, winrate: 57 },
          { championId: "Ornn", games: 5, winrate: 40 },
        ],
      },
      {
        name: "Grove", role: "Jungle", championPool: [
          { championId: "Nidalee", games: 11, winrate: 64 },
          { championId: "LeeSin", games: 10, winrate: 60 },
          { championId: "Viego", games: 8, winrate: 63 },
          { championId: "JarvanIV", games: 7, winrate: 57 },
          { championId: "Sejuani", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Briar", role: "Mid", championPool: [
          { championId: "Taliyah", games: 11, winrate: 64 },
          { championId: "Tristana", games: 9, winrate: 56 },
          { championId: "Ahri", games: 8, winrate: 63 },
          { championId: "Azir", games: 7, winrate: 57 },
          { championId: "TwistedFate", games: 5, winrate: 40 },
        ],
      },
      {
        name: "Kestrel", role: "Bot", championPool: [
          { championId: "Kalista", games: 10, winrate: 60 },
          { championId: "Varus", games: 9, winrate: 67 },
          { championId: "Kaisa", games: 8, winrate: 63 },
          { championId: "Xayah", games: 7, winrate: 57 },
          { championId: "Zeri", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Fern", role: "Support", championPool: [
          { championId: "Nautilus", games: 11, winrate: 64 },
          { championId: "Rell", games: 10, winrate: 60 },
          { championId: "Alistar", games: 8, winrate: 50 },
          { championId: "Rakan", games: 7, winrate: 57 },
          { championId: "Thresh", games: 5, winrate: 60 },
        ],
      },
    ],
    blueWinrate: 59, redWinrate: 51,
    fearlessEarlyWinrate: 61, fearlessDeepWinrate: 47,
    firstPickPriorities: ["Nidalee", "Renekton", "Taliyah", "Kalista", "Rell"],
    priorityBans: ["Vi", "Orianna", "KSante", "Ashe", "Rakan"],
    fearlessG12Top: ["Renekton", "Nidalee", "Taliyah", "Kalista", "Nautilus"],
    fearlessG35Top: ["Jax", "JarvanIV", "TwistedFate", "Zeri", "Thresh"],
    goldDiffCurve: minuteByMinute([
      { minute: 0, goldDiff: 0 }, { minute: 5, goldDiff: 180 },
      { minute: 10, goldDiff: 600 }, { minute: 15, goldDiff: 950 },
      { minute: 20, goldDiff: 1050 }, { minute: 25, goldDiff: 850 },
      { minute: 30, goldDiff: 700 }, { minute: 35, goldDiff: 520 },
    ]),
    objectiveControl: { voidgrubPct: 64, firstDrakePct: 49, heraldPct: 61, baronPct: 52, avgGameDurationMin: 30.8 },
    junglePathing: { topSidePct: 64, botSidePct: 36, preferredFirstClear: "Three camps toward top into an early lane contest" },
    howToWin: [
      { title: "Cover the top entrance", description: "In 14 of 22 fictional openings FlyQuest pathed top; ward the river entrance and avoid a blind early push.", sampleSize: 22 },
      { title: "Trade for the first drake", description: "FlyQuest secured first drake in 9 of 18 simulated games while investing in the upper river; prepare bot priority before trading objectives.", sampleSize: 18 },
      { title: "Extend the series", description: "The invented deep-series sample is 7 wins in 15 games; preserve flexible picks for the later drafts and challenge their second rotation.", sampleSize: 15 },
    ],
  },
  {
    id: "team-liquid",
    name: "Team Liquid",
    players: [
      {
        name: "Keel", role: "Top", championPool: [
          { championId: "Ornn", games: 12, winrate: 58 },
          { championId: "KSante", games: 10, winrate: 60 },
          { championId: "Gnar", games: 8, winrate: 63 },
          { championId: "Gragas", games: 7, winrate: 57 },
          { championId: "Aatrox", games: 5, winrate: 60 },
        ],
      },
      {
        name: "Current", role: "Jungle", championPool: [
          { championId: "Sejuani", games: 12, winrate: 58 },
          { championId: "Maokai", games: 10, winrate: 60 },
          { championId: "Vi", games: 8, winrate: 63 },
          { championId: "XinZhao", games: 7, winrate: 57 },
          { championId: "Poppy", games: 5, winrate: 60 },
        ],
      },
      {
        name: "Sounding", role: "Mid", championPool: [
          { championId: "Orianna", games: 12, winrate: 67 },
          { championId: "Azir", games: 10, winrate: 60 },
          { championId: "Syndra", games: 8, winrate: 63 },
          { championId: "Taliyah", games: 6, winrate: 50 },
          { championId: "AurelionSol", games: 5, winrate: 60 },
        ],
      },
      {
        name: "Wake", role: "Bot", championPool: [
          { championId: "Aphelios", games: 11, winrate: 64 },
          { championId: "Jinx", games: 10, winrate: 60 },
          { championId: "Ashe", games: 8, winrate: 63 },
          { championId: "Xayah", games: 7, winrate: 57 },
          { championId: "Ezreal", games: 5, winrate: 60 },
        ],
      },
      {
        name: "Harbor", role: "Support", championPool: [
          { championId: "Braum", games: 11, winrate: 64 },
          { championId: "Rakan", games: 10, winrate: 60 },
          { championId: "Nautilus", games: 8, winrate: 63 },
          { championId: "Lulu", games: 7, winrate: 57 },
          { championId: "Renata", games: 5, winrate: 60 },
        ],
      },
    ],
    blueWinrate: 57, redWinrate: 55,
    fearlessEarlyWinrate: 55, fearlessDeepWinrate: 60,
    firstPickPriorities: ["Orianna", "Sejuani", "Aphelios", "KSante", "Rakan"],
    priorityBans: ["Rumble", "Kalista", "Ahri", "Nidalee", "Leblanc"],
    fearlessG12Top: ["Ornn", "Sejuani", "Orianna", "Aphelios", "Braum"],
    fearlessG35Top: ["Gragas", "Poppy", "AurelionSol", "Ezreal", "Renata"],
    goldDiffCurve: minuteByMinute([
      { minute: 0, goldDiff: 0 }, { minute: 5, goldDiff: -90 },
      { minute: 10, goldDiff: -180 }, { minute: 15, goldDiff: 80 },
      { minute: 20, goldDiff: 420 }, { minute: 25, goldDiff: 920 },
      { minute: 30, goldDiff: 1550 }, { minute: 35, goldDiff: 2200 },
    ]),
    objectiveControl: { voidgrubPct: 46, firstDrakePct: 54, heraldPct: 51, baronPct: 63, avgGameDurationMin: 33.6 },
    junglePathing: { topSidePct: 44, botSidePct: 56, preferredFirstClear: "Full clear toward bot, then cover the mid wave" },
    howToWin: [
      { title: "Accelerate before scaling", description: "In the fictional sample Liquid won 4 of 12 games when trailing by at least 1,000 gold at 15 minutes; turn early priority into plates and vision.", sampleSize: 12 },
      { title: "Break the Baron setup", description: "Liquid secured Baron in 12 of 19 simulated games; clear mid and river wards before committing to a side-lane push.", sampleSize: 19 },
      { title: "Do not rely on attrition alone", description: "Liquid won 9 of 15 invented games 3–5; reserve a proactive engage option instead of assuming their late-series pools collapse.", sampleSize: 15 },
    ],
  },
  {
    id: "t1",
    name: "T1",
    players: [
      {
        name: "Crown", role: "Top", championPool: [
          { championId: "Rumble", games: 12, winrate: 67 },
          { championId: "Gnar", games: 10, winrate: 60 },
          { championId: "Jax", games: 8, winrate: 63 },
          { championId: "Aatrox", games: 7, winrate: 57 },
          { championId: "Gragas", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Pulse", role: "Jungle", championPool: [
          { championId: "LeeSin", games: 12, winrate: 67 },
          { championId: "Vi", games: 10, winrate: 60 },
          { championId: "Viego", games: 8, winrate: 63 },
          { championId: "MonkeyKing", games: 7, winrate: 57 },
          { championId: "Poppy", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Cipher", role: "Mid", championPool: [
          { championId: "Azir", games: 12, winrate: 67 },
          { championId: "Ahri", games: 10, winrate: 60 },
          { championId: "Orianna", games: 8, winrate: 63 },
          { championId: "Akali", games: 7, winrate: 57 },
          { championId: "TwistedFate", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Flare", role: "Bot", championPool: [
          { championId: "Varus", games: 12, winrate: 67 },
          { championId: "Xayah", games: 10, winrate: 60 },
          { championId: "Kalista", games: 8, winrate: 63 },
          { championId: "Caitlyn", games: 7, winrate: 57 },
          { championId: "Jinx", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Signal", role: "Support", championPool: [
          { championId: "Rakan", games: 12, winrate: 67 },
          { championId: "Nautilus", games: 10, winrate: 60 },
          { championId: "Rell", games: 8, winrate: 63 },
          { championId: "Thresh", games: 7, winrate: 57 },
          { championId: "Braum", games: 6, winrate: 50 },
        ],
      },
    ],
    blueWinrate: 65, redWinrate: 60,
    fearlessEarlyWinrate: 64, fearlessDeepWinrate: 59,
    firstPickPriorities: ["Azir", "Rumble", "LeeSin", "Varus", "Rakan"],
    priorityBans: ["Nidalee", "Taliyah", "Sejuani", "Kaisa", "KSante"],
    fearlessG12Top: ["Rumble", "LeeSin", "Azir", "Varus", "Rakan"],
    fearlessG35Top: ["Gragas", "MonkeyKing", "TwistedFate", "Caitlyn", "Thresh"],
    goldDiffCurve: minuteByMinute([
      { minute: 0, goldDiff: 0 }, { minute: 5, goldDiff: 140 },
      { minute: 10, goldDiff: 480 }, { minute: 15, goldDiff: 900 },
      { minute: 20, goldDiff: 1500 }, { minute: 25, goldDiff: 2300 },
      { minute: 30, goldDiff: 2900 }, { minute: 35, goldDiff: 3350 },
    ]),
    objectiveControl: { voidgrubPct: 59, firstDrakePct: 56, heraldPct: 64, baronPct: 66, avgGameDurationMin: 30.6 },
    junglePathing: { topSidePct: 52, botSidePct: 48, preferredFirstClear: "Flexible three-camp clear toward the lane with setup" },
    howToWin: [
      { title: "Track support roams", description: "T1 created a mid-lane numbers advantage before 10 minutes in 13 of 20 fictional games; ping support movement and guard river approaches.", sampleSize: 20 },
      { title: "Deny Herald conversion", description: "T1 took Herald in 14 of 22 simulated games; contest vision early or take a cross-map tower before the charge lands.", sampleSize: 22 },
      { title: "Respect the second engage", description: "T1 won 10 of 14 invented teamfights around Baron after an initial engage was repelled; retain peel and avoid chasing through fog.", sampleSize: 14 },
    ],
  },
  {
    id: "gen-g",
    name: "Gen.G",
    players: [
      {
        name: "Granite", role: "Top", championPool: [
          { championId: "KSante", games: 12, winrate: 67 },
          { championId: "Ornn", games: 10, winrate: 60 },
          { championId: "Rumble", games: 8, winrate: 63 },
          { championId: "Jax", games: 7, winrate: 57 },
          { championId: "Ambessa", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Axis", role: "Jungle", championPool: [
          { championId: "Maokai", games: 12, winrate: 67 },
          { championId: "Sejuani", games: 10, winrate: 60 },
          { championId: "Viego", games: 8, winrate: 63 },
          { championId: "XinZhao", games: 7, winrate: 57 },
          { championId: "Nidalee", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Prism", role: "Mid", championPool: [
          { championId: "Syndra", games: 12, winrate: 67 },
          { championId: "Azir", games: 10, winrate: 60 },
          { championId: "Orianna", games: 8, winrate: 63 },
          { championId: "Leblanc", games: 7, winrate: 57 },
          { championId: "AurelionSol", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Orbit", role: "Bot", championPool: [
          { championId: "Zeri", games: 12, winrate: 67 },
          { championId: "Ashe", games: 10, winrate: 60 },
          { championId: "Kaisa", games: 8, winrate: 63 },
          { championId: "Jinx", games: 7, winrate: 57 },
          { championId: "Ezreal", games: 6, winrate: 50 },
        ],
      },
      {
        name: "Aegis", role: "Support", championPool: [
          { championId: "Rell", games: 12, winrate: 67 },
          { championId: "Braum", games: 10, winrate: 60 },
          { championId: "Nautilus", games: 8, winrate: 63 },
          { championId: "Lulu", games: 7, winrate: 57 },
          { championId: "Renata", games: 6, winrate: 50 },
        ],
      },
    ],
    blueWinrate: 67, redWinrate: 62,
    fearlessEarlyWinrate: 65, fearlessDeepWinrate: 63,
    firstPickPriorities: ["Syndra", "Maokai", "KSante", "Zeri", "Rell"],
    priorityBans: ["Azir", "Rumble", "Vi", "Kalista", "Taliyah"],
    fearlessG12Top: ["KSante", "Maokai", "Syndra", "Zeri", "Rell"],
    fearlessG35Top: ["Ambessa", "XinZhao", "Leblanc", "Ezreal", "Renata"],
    goldDiffCurve: minuteByMinute([
      { minute: 0, goldDiff: 0 }, { minute: 5, goldDiff: 80 },
      { minute: 10, goldDiff: 310 }, { minute: 15, goldDiff: 720 },
      { minute: 20, goldDiff: 1300 }, { minute: 25, goldDiff: 2150 },
      { minute: 30, goldDiff: 3100 }, { minute: 35, goldDiff: 3850 },
    ]),
    objectiveControl: { voidgrubPct: 54, firstDrakePct: 63, heraldPct: 60, baronPct: 70, avgGameDurationMin: 32.2 },
    junglePathing: { topSidePct: 46, botSidePct: 54, preferredFirstClear: "Full clear toward bot with mid priority for the first river reset" },
    howToWin: [
      { title: "Interrupt mid priority", description: "In 15 of 23 fictional games Gen.G secured first drake; attack the mid wave before spawning rather than entering the river late.", sampleSize: 23 },
      { title: "Avoid the Baron squeeze", description: "Gen.G secured Baron in 14 of 20 simulated games; place deep wards before the setup and threaten a side wave to split their formation.", sampleSize: 20 },
      { title: "Keep answers for late drafts", description: "Gen.G won 10 of 16 invented games 3–5; save a reliable initiation tool and do not assume one target ban will exhaust their pool.", sampleSize: 16 },
    ],
  },
];