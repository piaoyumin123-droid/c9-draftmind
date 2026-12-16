import type { Champion, Role } from '../lib/draft/types';

const DDRAGON_VERSION = '16.24.1';

export function getChampionIconUrl(ddragonKey: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/champion/${encodeURIComponent(ddragonKey)}.png`;
}

function champion(
  ddragonKey: string,
  primaryRole: Role,
  data: Omit<Champion, 'id' | 'ddragonKey' | 'primaryRole'>,
): Champion {
  return { id: ddragonKey, ddragonKey, primaryRole, ...data };
}

// Counters list opponents this champion is well equipped to play against.
export const champions: Champion[] = [
  champion('Aatrox', 'Top', {
    name: 'Aatrox', secondaryRoles: [], damageType: 'AD', compTags: ['Engage', 'Split'],
    early: 7, mid: 9, late: 6, engage: 6, objective: 6, teamfight: 8,
    counters: ['Ornn', 'Sylas'], synergies: ['Sejuani', 'Orianna'],
  }),
  champion('Camille', 'Top', {
    name: 'Camille', secondaryRoles: [], damageType: 'AD', compTags: ['Pick', 'Split'],
    early: 5, mid: 8, late: 9, engage: 8, objective: 6, teamfight: 6,
    counters: ['Gnar', 'Corki'], synergies: ['JarvanIV', 'Sejuani'],
  }),
  champion('Chogath', 'Top', {
    name: "Cho'Gath", secondaryRoles: ['Mid'], damageType: 'AP', compTags: ['Scaling', 'Pick'],
    early: 4, mid: 6, late: 9, engage: 5, objective: 9, teamfight: 8,
    counters: ['Ornn', 'Sejuani'], synergies: ['JarvanIV', 'Ashe'],
  }),
  champion('Gnar', 'Top', {
    name: 'Gnar', secondaryRoles: [], damageType: 'AD', compTags: ['Engage', 'Split'],
    early: 7, mid: 8, late: 7, engage: 8, objective: 6, teamfight: 8,
    counters: ['Renekton', 'Aatrox'], synergies: ['JarvanIV', 'Orianna'],
  }),
  champion('Gwen', 'Top', {
    name: 'Gwen', secondaryRoles: ['Jungle'], damageType: 'AP', compTags: ['Scaling', 'Split'],
    early: 4, mid: 7, late: 10, engage: 3, objective: 9, teamfight: 8,
    counters: ['Ornn', 'Chogath'], synergies: ['Sejuani', 'Lulu'],
  }),
  champion('Jax', 'Top', {
    name: 'Jax', secondaryRoles: [], damageType: 'Mixed', compTags: ['Scaling', 'Split'],
    early: 5, mid: 8, late: 10, engage: 5, objective: 8, teamfight: 6,
    counters: ['Camille', 'Gwen'], synergies: ['Sejuani', 'Orianna'],
  }),
  champion('KSante', 'Top', {
    name: "K'Sante", secondaryRoles: [], damageType: 'AD', compTags: ['Engage', 'Protect'],
    early: 5, mid: 7, late: 8, engage: 7, objective: 5, teamfight: 8,
    counters: ['Renekton', 'Jax'], synergies: ['Nidalee', 'Ashe'],
  }),
  champion('Kennen', 'Top', {
    name: 'Kennen', secondaryRoles: [], damageType: 'AP', compTags: ['Engage'],
    early: 7, mid: 8, late: 8, engage: 9, objective: 6, teamfight: 10,
    counters: ['Gnar', 'Jax'], synergies: ['JarvanIV', 'Rell'],
  }),
  champion('Ornn', 'Top', {
    name: 'Ornn', secondaryRoles: [], damageType: 'AP', compTags: ['Engage', 'Scaling'],
    early: 4, mid: 7, late: 9, engage: 9, objective: 6, teamfight: 10,
    counters: ['Camille', 'Kennen'], synergies: ['Orianna', 'Jinx'],
  }),
  champion('Renekton', 'Top', {
    name: 'Renekton', secondaryRoles: [], damageType: 'AD', compTags: ['Pick', 'Engage'],
    early: 9, mid: 8, late: 5, engage: 6, objective: 6, teamfight: 6,
    counters: ['Jax', 'Camille'], synergies: ['Nidalee', 'LeeSin'],
  }),
  champion('Rumble', 'Top', {
    name: 'Rumble', secondaryRoles: ['Mid'], damageType: 'AP', compTags: ['Engage', 'Poke'],
    early: 8, mid: 9, late: 7, engage: 8, objective: 8, teamfight: 10,
    counters: ['KSante', 'Ornn'], synergies: ['JarvanIV', 'Rell'],
  }),

  champion('Belveth', 'Jungle', {
    name: "Bel'Veth", secondaryRoles: [], damageType: 'AD', compTags: ['Scaling', 'Split'],
    early: 6, mid: 8, late: 9, engage: 5, objective: 10, teamfight: 6,
    counters: ['Sejuani', 'Maokai'], synergies: ['Renekton', 'Ahri'],
  }),
  champion('Fiddlesticks', 'Jungle', {
    name: 'Fiddlesticks', secondaryRoles: [], damageType: 'AP', compTags: ['Engage', 'Pick'],
    early: 4, mid: 8, late: 8, engage: 9, objective: 7, teamfight: 10,
    counters: ['Jinx', 'Aphelios'], synergies: ['Rell', 'Orianna'],
  }),
  champion('JarvanIV', 'Jungle', {
    name: 'Jarvan IV', secondaryRoles: [], damageType: 'AD', compTags: ['Engage', 'Pick'],
    early: 9, mid: 8, late: 5, engage: 10, objective: 7, teamfight: 8,
    counters: ['Jinx', 'Orianna'], synergies: ['Orianna', 'Rumble'],
  }),
  champion('Khazix', 'Jungle', {
    name: "Kha'Zix", secondaryRoles: [], damageType: 'AD', compTags: ['Pick'],
    early: 6, mid: 9, late: 7, engage: 5, objective: 7, teamfight: 4,
    counters: ['Nidalee', 'Corki'], synergies: ['Ahri', 'Nautilus'],
  }),
  champion('LeeSin', 'Jungle', {
    name: 'Lee Sin', secondaryRoles: [], damageType: 'AD', compTags: ['Pick', 'Engage'],
    early: 9, mid: 8, late: 5, engage: 8, objective: 8, teamfight: 6,
    counters: ['Nidalee', 'Fiddlesticks'], synergies: ['Renekton', 'Ahri'],
  }),
  champion('Maokai', 'Jungle', {
    name: 'Maokai', secondaryRoles: ['Top', 'Support'], damageType: 'AP', compTags: ['Engage', 'Pick'],
    early: 6, mid: 8, late: 8, engage: 10, objective: 8, teamfight: 9,
    counters: ['Leblanc', 'Akali'], synergies: ['Xayah', 'Orianna'],
  }),
  champion('MonkeyKing', 'Jungle', {
    name: 'Wukong', secondaryRoles: ['Top'], damageType: 'AD', compTags: ['Engage'],
    early: 6, mid: 9, late: 7, engage: 9, objective: 7, teamfight: 9,
    counters: ['Jax', 'Lucian'], synergies: ['Orianna', 'Kennen'],
  }),
  champion('Nidalee', 'Jungle', {
    name: 'Nidalee', secondaryRoles: [], damageType: 'AP', compTags: ['Poke', 'Pick'],
    early: 10, mid: 8, late: 4, engage: 3, objective: 8, teamfight: 5,
    counters: ['Sejuani', 'Maokai'], synergies: ['Renekton', 'KSante'],
  }),
  champion('RekSai', 'Jungle', {
    name: "Rek'Sai", secondaryRoles: [], damageType: 'AD', compTags: ['Pick', 'Engage'],
    early: 9, mid: 7, late: 4, engage: 8, objective: 7, teamfight: 5,
    counters: ['Nidalee', 'Belveth'], synergies: ['Renekton', 'Ahri'],
  }),
  champion('Sejuani', 'Jungle', {
    name: 'Sejuani', secondaryRoles: ['Top'], damageType: 'AP', compTags: ['Engage', 'Protect'],
    early: 6, mid: 8, late: 8, engage: 10, objective: 7, teamfight: 9,
    counters: ['LeeSin', 'Akali'], synergies: ['Jax', 'Sylas'],
  }),
  champion('Vi', 'Jungle', {
    name: 'Vi', secondaryRoles: [], damageType: 'AD', compTags: ['Engage', 'Pick'],
    early: 7, mid: 9, late: 6, engage: 10, objective: 8, teamfight: 7,
    counters: ['Kaisa', 'Corki'], synergies: ['Ahri', 'Orianna'],
  }),

  champion('Ahri', 'Mid', {
    name: 'Ahri', secondaryRoles: [], damageType: 'AP', compTags: ['Pick'],
    early: 6, mid: 9, late: 7, engage: 7, objective: 6, teamfight: 7,
    counters: ['Sylas', 'Leblanc'], synergies: ['Vi', 'RekSai'],
  }),
  champion('Akali', 'Mid', {
    name: 'Akali', secondaryRoles: ['Top'], damageType: 'AP', compTags: ['Pick', 'Split'],
    early: 5, mid: 9, late: 7, engage: 5, objective: 4, teamfight: 7,
    counters: ['Orianna', 'Corki'], synergies: ['Sejuani', 'Maokai'],
  }),
  champion('Azir', 'Mid', {
    name: 'Azir', secondaryRoles: [], damageType: 'AP', compTags: ['Scaling', 'Protect'],
    early: 4, mid: 7, late: 10, engage: 6, objective: 9, teamfight: 10,
    counters: ['Sylas', 'Corki'], synergies: ['Sejuani', 'Rell'],
  }),
  champion('Corki', 'Mid', {
    name: 'Corki', secondaryRoles: [], damageType: 'AD', compTags: ['Poke', 'Scaling'],
    early: 5, mid: 8, late: 9, engage: 2, objective: 8, teamfight: 8,
    counters: ['Orianna', 'Hwei'], synergies: ['Maokai', 'Nautilus'],
  }),
  champion('Hwei', 'Mid', {
    name: 'Hwei', secondaryRoles: ['Support'], damageType: 'AP', compTags: ['Poke', 'Protect'],
    early: 5, mid: 8, late: 9, engage: 5, objective: 8, teamfight: 10,
    counters: ['Taliyah', 'Azir'], synergies: ['JarvanIV', 'Ashe'],
  }),
  champion('Leblanc', 'Mid', {
    name: 'LeBlanc', secondaryRoles: [], damageType: 'AP', compTags: ['Pick', 'Poke'],
    early: 8, mid: 9, late: 6, engage: 5, objective: 4, teamfight: 5,
    counters: ['Azir', 'Corki'], synergies: ['Vi', 'Nidalee'],
  }),
  champion('Orianna', 'Mid', {
    name: 'Orianna', secondaryRoles: [], damageType: 'AP', compTags: ['Scaling', 'Protect'],
    early: 6, mid: 8, late: 9, engage: 7, objective: 8, teamfight: 10,
    counters: ['Azir', 'Hwei'], synergies: ['JarvanIV', 'MonkeyKing'],
  }),
  champion('Ryze', 'Mid', {
    name: 'Ryze', secondaryRoles: ['Top'], damageType: 'AP', compTags: ['Scaling', 'Split'],
    early: 4, mid: 7, late: 9, engage: 5, objective: 7, teamfight: 8,
    counters: ['Sylas', 'Akali'], synergies: ['Sejuani', 'Maokai'],
  }),
  champion('Sylas', 'Mid', {
    name: 'Sylas', secondaryRoles: ['Top'], damageType: 'AP', compTags: ['Pick', 'Engage'],
    early: 5, mid: 9, late: 8, engage: 7, objective: 5, teamfight: 8,
    counters: ['Maokai', 'Alistar'], synergies: ['Sejuani', 'Maokai'],
  }),
  champion('Taliyah', 'Mid', {
    name: 'Taliyah', secondaryRoles: ['Jungle'], damageType: 'AP', compTags: ['Pick', 'Poke'],
    early: 6, mid: 9, late: 8, engage: 6, objective: 8, teamfight: 9,
    counters: ['Akali', 'Leblanc'], synergies: ['Vi', 'Nautilus'],
  }),
  champion('TwistedFate', 'Mid', {
    name: 'Twisted Fate', secondaryRoles: ['Top'], damageType: 'AP', compTags: ['Pick', 'Split'],
    early: 5, mid: 8, late: 7, engage: 6, objective: 6, teamfight: 6,
    counters: ['Akali', 'Sylas'], synergies: ['RekSai', 'Camille'],
  }),

  champion('Aphelios', 'Bot', {
    name: 'Aphelios', secondaryRoles: [], damageType: 'AD', compTags: ['Scaling', 'Protect'],
    early: 4, mid: 7, late: 10, engage: 3, objective: 9, teamfight: 10,
    counters: ['Alistar', 'Rell'], synergies: ['Lulu', 'Thresh'],
  }),
  champion('Ashe', 'Bot', {
    name: 'Ashe', secondaryRoles: ['Support'], damageType: 'AD', compTags: ['Pick', 'Poke'],
    early: 8, mid: 7, late: 8, engage: 9, objective: 8, teamfight: 8,
    counters: ['Kalista', 'Rakan'], synergies: ['Maokai', 'Nautilus'],
  }),
  champion('Caitlyn', 'Bot', {
    name: 'Caitlyn', secondaryRoles: [], damageType: 'AD', compTags: ['Poke', 'Scaling'],
    early: 9, mid: 6, late: 9, engage: 3, objective: 9, teamfight: 8,
    counters: ['Xayah', 'Aphelios'], synergies: ['Hwei', 'Bard'],
  }),
  champion('Ezreal', 'Bot', {
    name: 'Ezreal', secondaryRoles: [], damageType: 'Mixed', compTags: ['Poke'],
    early: 6, mid: 9, late: 8, engage: 2, objective: 7, teamfight: 7,
    counters: ['Nautilus', 'Ashe'], synergies: ['Milio', 'Bard'],
  }),
  champion('Jhin', 'Bot', {
    name: 'Jhin', secondaryRoles: [], damageType: 'AD', compTags: ['Pick', 'Poke'],
    early: 7, mid: 8, late: 7, engage: 6, objective: 5, teamfight: 7,
    counters: ['Ashe', 'Caitlyn'], synergies: ['Nautilus', 'Maokai'],
  }),
  champion('Jinx', 'Bot', {
    name: 'Jinx', secondaryRoles: [], damageType: 'AD', compTags: ['Scaling', 'Protect'],
    early: 4, mid: 7, late: 10, engage: 3, objective: 10, teamfight: 10,
    counters: ['Aphelios', 'Xayah'], synergies: ['Lulu', 'Thresh'],
  }),
  champion('Kaisa', 'Bot', {
    name: "Kai'Sa", secondaryRoles: [], damageType: 'Mixed', compTags: ['Scaling', 'Pick'],
    early: 5, mid: 8, late: 9, engage: 5, objective: 8, teamfight: 8,
    counters: ['Caitlyn', 'Ezreal'], synergies: ['Nautilus', 'Rell'],
  }),
  champion('Kalista', 'Bot', {
    name: 'Kalista', secondaryRoles: [], damageType: 'AD', compTags: ['Engage', 'Pick'],
    early: 9, mid: 8, late: 6, engage: 8, objective: 10, teamfight: 7,
    counters: ['Aphelios', 'Jinx'], synergies: ['Rell', 'Alistar'],
  }),
  champion('Lucian', 'Bot', {
    name: 'Lucian', secondaryRoles: ['Mid'], damageType: 'AD', compTags: ['Poke'],
    early: 9, mid: 8, late: 6, engage: 3, objective: 7, teamfight: 6,
    counters: ['Kaisa', 'Aphelios'], synergies: ['Braum', 'Milio'],
  }),
  champion('Varus', 'Bot', {
    name: 'Varus', secondaryRoles: [], damageType: 'Mixed', compTags: ['Poke', 'Engage'],
    early: 8, mid: 8, late: 8, engage: 8, objective: 8, teamfight: 8,
    counters: ['Kalista', 'Ashe'], synergies: ['Ashe', 'Nautilus'],
  }),
  champion('Xayah', 'Bot', {
    name: 'Xayah', secondaryRoles: [], damageType: 'AD', compTags: ['Scaling', 'Protect'],
    early: 5, mid: 8, late: 9, engage: 4, objective: 9, teamfight: 9,
    counters: ['Rakan', 'Alistar'], synergies: ['Rakan', 'Maokai'],
  }),

  champion('Alistar', 'Support', {
    name: 'Alistar', secondaryRoles: [], damageType: 'AP', compTags: ['Engage', 'Protect'],
    early: 6, mid: 8, late: 8, engage: 9, objective: 5, teamfight: 9,
    counters: ['Rakan', 'Nautilus'], synergies: ['Kalista', 'Kaisa'],
  }),
  champion('Bard', 'Support', {
    name: 'Bard', secondaryRoles: [], damageType: 'AP', compTags: ['Pick', 'Protect'],
    early: 6, mid: 8, late: 8, engage: 8, objective: 7, teamfight: 8,
    counters: ['Thresh', 'Nautilus'], synergies: ['Ezreal', 'Caitlyn'],
  }),
  champion('Braum', 'Support', {
    name: 'Braum', secondaryRoles: [], damageType: 'Mixed', compTags: ['Protect', 'Engage'],
    early: 6, mid: 8, late: 8, engage: 6, objective: 6, teamfight: 9,
    counters: ['Lucian', 'Rakan'], synergies: ['Lucian', 'Ashe'],
  }),
  champion('Lulu', 'Support', {
    name: 'Lulu', secondaryRoles: [], damageType: 'AP', compTags: ['Protect', 'Scaling'],
    early: 6, mid: 8, late: 9, engage: 3, objective: 6, teamfight: 9,
    counters: ['Kaisa', 'Vi'], synergies: ['Jinx', 'Aphelios'],
  }),
  champion('Milio', 'Support', {
    name: 'Milio', secondaryRoles: [], damageType: 'AP', compTags: ['Protect', 'Scaling'],
    early: 5, mid: 7, late: 9, engage: 2, objective: 6, teamfight: 9,
    counters: ['Ashe', 'Rell'], synergies: ['Lucian', 'Caitlyn'],
  }),
  champion('Nautilus', 'Support', {
    name: 'Nautilus', secondaryRoles: [], damageType: 'AP', compTags: ['Engage', 'Pick'],
    early: 8, mid: 8, late: 7, engage: 10, objective: 6, teamfight: 8,
    counters: ['Jinx', 'Jhin'], synergies: ['Kaisa', 'Kalista'],
  }),
  champion('Rakan', 'Support', {
    name: 'Rakan', secondaryRoles: [], damageType: 'AP', compTags: ['Engage', 'Protect'],
    early: 6, mid: 9, late: 8, engage: 10, objective: 6, teamfight: 10,
    counters: ['Lulu', 'Jinx'], synergies: ['Xayah', 'Orianna'],
  }),
  champion('Renata', 'Support', {
    name: 'Renata Glasc', secondaryRoles: [], damageType: 'AP', compTags: ['Protect', 'Engage'],
    early: 6, mid: 8, late: 9, engage: 6, objective: 6, teamfight: 10,
    counters: ['Rell', 'MonkeyKing'], synergies: ['Kalista', 'Jinx'],
  }),
  champion('Rell', 'Support', {
    name: 'Rell', secondaryRoles: [], damageType: 'AP', compTags: ['Engage', 'Protect'],
    early: 7, mid: 9, late: 8, engage: 10, objective: 7, teamfight: 10,
    counters: ['Lulu', 'Aphelios'], synergies: ['Kaisa', 'Kalista'],
  }),
  champion('Senna', 'Support', {
    name: 'Senna', secondaryRoles: ['Bot'], damageType: 'AD', compTags: ['Poke', 'Scaling', 'Protect'],
    early: 7, mid: 7, late: 9, engage: 4, objective: 6, teamfight: 8,
    counters: ['Braum', 'Milio'], synergies: ['TahmKench', 'Maokai'],
  }),
  champion('TahmKench', 'Support', {
    name: 'Tahm Kench', secondaryRoles: ['Top'], damageType: 'AP', compTags: ['Protect', 'Pick'],
    early: 7, mid: 7, late: 8, engage: 6, objective: 5, teamfight: 8,
    counters: ['Nautilus', 'Vi'], synergies: ['Senna', 'Aphelios'],
  }),
  champion('Thresh', 'Support', {
    name: 'Thresh', secondaryRoles: [], damageType: 'AP', compTags: ['Pick', 'Protect'],
    early: 7, mid: 8, late: 8, engage: 9, objective: 6, teamfight: 8,
    counters: ['Rakan', 'Alistar'], synergies: ['Aphelios', 'Jinx'],
  }),
  champion('Ambessa', 'Top', {
    name: 'Ambessa', secondaryRoles: ['Jungle'], damageType: 'AD', compTags: ['Engage', 'Split'],
    early: 7, mid: 9, late: 8, engage: 9, objective: 6, teamfight: 9,
    counters: ['Gnar', 'Kennen'], synergies: ['Orianna', 'Rell'],
  }),
  champion('Gragas', 'Top', {
    name: 'Gragas', secondaryRoles: ['Jungle', 'Mid'], damageType: 'AP', compTags: ['Engage', 'Protect'],
    early: 7, mid: 8, late: 7, engage: 8, objective: 7, teamfight: 9,
    counters: ['Jax', 'Camille'], synergies: ['Yasuo', 'Jinx'].filter((id) => id !== 'Yasuo'),
  }),
  champion('Poppy', 'Jungle', {
    name: 'Poppy', secondaryRoles: ['Top', 'Support'], damageType: 'AD', compTags: ['Protect', 'Engage'],
    early: 8, mid: 8, late: 7, engage: 7, objective: 8, teamfight: 9,
    counters: ['LeeSin', 'Vi'], synergies: ['Ashe', 'Taliyah'],
  }),
  champion('Viego', 'Jungle', {
    name: 'Viego', secondaryRoles: [], damageType: 'AD', compTags: ['Pick', 'Scaling'],
    early: 7, mid: 9, late: 8, engage: 6, objective: 8, teamfight: 9,
    counters: ['Maokai', 'Sejuani'], synergies: ['Nautilus', 'Ahri'],
  }),
  champion('XinZhao', 'Jungle', {
    name: 'Xin Zhao', secondaryRoles: [], damageType: 'AD', compTags: ['Engage', 'Pick'],
    early: 9, mid: 8, late: 5, engage: 8, objective: 9, teamfight: 8,
    counters: ['Nidalee', 'Viego'], synergies: ['Orianna', 'Ahri'],
  }),
  champion('AurelionSol', 'Mid', {
    name: 'Aurelion Sol', secondaryRoles: [], damageType: 'AP', compTags: ['Scaling', 'Protect'],
    early: 3, mid: 7, late: 10, engage: 6, objective: 9, teamfight: 10,
    counters: ['Azir', 'Orianna'], synergies: ['Sejuani', 'Rell'],
  }),
  champion('Syndra', 'Mid', {
    name: 'Syndra', secondaryRoles: [], damageType: 'AP', compTags: ['Pick', 'Poke'],
    early: 8, mid: 9, late: 8, engage: 5, objective: 7, teamfight: 8,
    counters: ['Azir', 'Orianna'], synergies: ['Vi', 'LeeSin'],
  }),
  champion('Tristana', 'Bot', {
    name: 'Tristana', secondaryRoles: ['Mid'], damageType: 'AD', compTags: ['Scaling', 'Split'],
    early: 7, mid: 8, late: 9, engage: 4, objective: 9, teamfight: 8,
    counters: ['Corki', 'Azir'], synergies: ['Rell', 'Nautilus'],
  }),
  champion('Zeri', 'Bot', {
    name: 'Zeri', secondaryRoles: [], damageType: 'Mixed', compTags: ['Scaling', 'Protect'],
    early: 4, mid: 8, late: 10, engage: 4, objective: 8, teamfight: 10,
    counters: ['Ashe', 'Varus'], synergies: ['Lulu', 'Rakan'],
  }),
];