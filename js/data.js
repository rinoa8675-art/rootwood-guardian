'use strict';
// Card definitions, rarities, relics, enemy roster, encounters & asset manifest

const ART_PATHS = {
  // 9 dedicated stage background illustrations (assets/bg_stage1..9.webp,
  // sliced by tools/slice_bosses_bgs.py from assets/sheets/bg_sheet1..3.webp)
  bg0: './assets/bg_stage1.webp',
  bg1: './assets/bg_stage2.webp',
  bg2: './assets/bg_stage3.webp',
  bg3: './assets/bg_stage4.webp',
  bg4: './assets/bg_stage5.webp',
  bg5: './assets/bg_stage6.webp',
  bg6: './assets/bg_stage7.webp',
  bg7: './assets/bg_stage8.webp',
  bg8: './assets/bg_stage9.webp',
  hero: './assets/hero.webp',
  moth: './assets/enemy_moth.webp',
  imp: './assets/enemy_imp.webp',
  bell: './assets/enemy_bell.webp',
  boss: './assets/boss_stag.webp',
  mob_goblin: './assets/mobs/goblin.png',
  mob_moth: './assets/mobs/moth.png',
  mob_toad: './assets/mobs/toad.png',
  mob_wolf: './assets/mobs/wolf.png',
  mob_mushroom: './assets/mobs/mushroom.png',
  mob_turtle: './assets/mobs/turtle.png',
  mob_sentinel: './assets/mobs/sentinel.png',
  mob_fox: './assets/mobs/fox.png',
  mob_boss: './assets/mobs/boss.png',
  mob_sproutling: './assets/mobs/sproutling.png',
  mob_dewfox: './assets/mobs/dewfox.png',
  mob_barkbeetle: './assets/mobs/barkbeetle.png',
  mob_lanternmoth: './assets/mobs/lanternmoth.png',
  mob_mudfrog: './assets/mobs/mudfrog.png',
  mob_thornrat: './assets/mobs/thornrat.png',
  mob_mossgolem: './assets/mobs/mossgolem.png',
  mob_rainspirit: './assets/mobs/rainspirit.png',
  mob_rootserpent: './assets/mobs/rootserpent.png',
  mob_stonecrab: './assets/mobs/stonecrab.png',
  mob_mistdeer: './assets/mobs/mistdeer.png',
  mob_sporebat: './assets/mobs/sporebat.png',
  mob_emberimp: './assets/mobs/emberimp.png',
  mob_bogwitch: './assets/mobs/bogwitch.png',
  mob_ironboar: './assets/mobs/ironboar.png',
  mob_graveowl: './assets/mobs/graveowl.png',
  mob_bloodvine: './assets/mobs/bloodvine.png',
  mob_ashwolf: './assets/mobs/ashwolf.png',
  mob_bellwraith: './assets/mobs/bellwraith.png',
  mob_swampking: './assets/mobs/swampking.png',
  mob_moonrabbit: './assets/mobs/moonrabbit.png',
  mob_crystalstag: './assets/mobs/crystalstag.png',
  mob_nightpanther: './assets/mobs/nightpanther.png',
  mob_plaguemoth: './assets/mobs/plaguemoth.png',
  mob_rootknight: './assets/mobs/rootknight.png',
  mob_inkserpent: './assets/mobs/inkserpent.png',
  mob_frostmoth: './assets/mobs/frostmoth.png',
  mob_obsidianturtle: './assets/mobs/obsidianturtle.png',
  mob_soulharvester: './assets/mobs/soulharvester.png',
  mob_thornqueen: './assets/mobs/thornqueen.png',
  mob_voidfox: './assets/mobs/voidfox.png',
  mob_ancienttreant: './assets/mobs/ancienttreant.png',
  mob_shadowimp: './assets/mobs/shadowimp.png',
  mob_goldbeetle: './assets/mobs/goldbeetle.png',
  mob_windsparrow: './assets/mobs/windsparrow.png',
  mob_pondspirit: './assets/mobs/pondspirit.png',
  mob_cindertoad: './assets/mobs/cindertoad.png',
  mob_gloomshroom: './assets/mobs/gloomshroom.png',
  mob_stormhawk: './assets/mobs/stormhawk.png',
  mob_bonebell: './assets/mobs/bonebell.png',
  mob_elderroot: './assets/mobs/elderroot.png'
};

// 50 dedicated boss illustrations (assets/bosses/boss01..50.webp, sliced by
// tools/slice_bosses_bgs.py from assets/sheets/boss_sheet1..2.webp).
// Bosses past the 50th reuse them with a hue rotate.
const BOSS_ART_COUNT = 50;
for (let i = 1; i <= BOSS_ART_COUNT; i++) {
  ART_PATHS['boss' + String(i).padStart(2, '0')] =
    './assets/bosses/boss' + String(i).padStart(2, '0') + '.webp';
}

const RARITY_COST = { common: [20, 50], rare: [28, 68], epic: [38, 88], legendary: [52, 115] };

/* ================= CLEAN VECTOR ICONS ================= */

const CARD_ICONS = {

  blade: `<svg viewBox="0 0 24 24" fill="none" stroke="#ff7c87" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>`,

  gale: `<svg viewBox="0 0 24 24" fill="none" stroke="#75e38a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.59 4.59A2 2 0 1 1 11 8H2"/><path d="M12.59 19.41A2 2 0 1 0 14 16H2"/><path d="M17.73 7.73A2.5 2.5 0 1 1 19.5 12H2"/></svg>`,

  iron: `<svg viewBox="0 0 24 24" fill="none" stroke="#9ec0de" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v8"/></svg>`,

  vital: `<svg viewBox="0 0 24 24" fill="#eb637c" stroke="#ffb3c0" stroke-width="1.6"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,

  keen: `<svg viewBox="0 0 24 24" fill="#f09b38" stroke="#ffe0a6" stroke-width="1.6" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,

  drain: `<svg viewBox="0 0 24 24" fill="#a864bd" stroke="#e3b6f0" stroke-width="1.8"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,

  flame: `<svg viewBox="0 0 24 24" fill="#e86b38" stroke="#ffd299" stroke-width="1.6" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,

  aegis: `<svg viewBox="0 0 24 24" fill="none" stroke="#f5cc53" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/></svg>`,

  draw: `<svg viewBox="0 0 24 24" fill="none" stroke="#8ef2cb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="12" height="15" rx="2"/><path d="M8 6V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-2"/></svg>`

};


/* ================= CARD & RELIC MECHANICS ================= */

const CARD_DEFS = {
  // Cards are split by kind. A permanent card only raises one permanent
  // stat; a temporary card only applies one immediate battle effect.
  blade: { id: 'blade', kind: 'permanent', cost: 2, color: '#dc4c59', stat: { atk: 6 } },
  gale:  { id: 'gale',  kind: 'permanent', cost: 2, color: '#57c268', stat: { aspd: 0.25 } },
  iron:  { id: 'iron',  kind: 'permanent', cost: 2, color: '#708ca8', stat: { def: 3 } },
  vital: { id: 'vital', kind: 'permanent', cost: 2, color: '#eb637c', stat: { maxHp: 18 } },
  keen:  { id: 'keen',  kind: 'temporary', cost: 2, color: '#f09b38', temp: { type: 'damage', value: 36 } },
  drain: { id: 'drain', kind: 'temporary', cost: 2, color: '#a864bd', temp: { type: 'heal', value: 32 } },
  flame: { id: 'flame', kind: 'temporary', cost: 3, color: '#e86b38', temp: { type: 'burn', value: 8 } },
  aegis: { id: 'aegis', kind: 'temporary', cost: 2, color: '#ebd45c', temp: { type: 'shield', value: 36 } },
  draw:  { id: 'draw',  kind: 'temporary', cost: 1, color: '#5fd4a8', temp: { type: 'draw', value: 2 } }
};

const CARD_IDS = Object.keys(CARD_DEFS);

// Deckbuilding loop: start from a random 6-8 card base deck, then after
// every cleared stage pick 1 of 3 reward cards to add, remove cards for
// stones, and merge 3 identical cards (same kind + tier) into one card of
// the next tier. Permanent cards raise one stat; temporary cards apply
// one immediate effect. A card never does both, at any tier. There is no
// post-battle permanent-stat reward choice: growth comes from cards.
// No free refill: playing a card does NOT draw a replacement. New cards
// only come from paying stones (paid draw, cost rises each use in the
// same battle) or from playing a draw card.
const HAND_SIZE = 5;

// Single source of truth for combat pacing. game.js and tools/balance-sim.js
// both read these, so simulation numbers match the shipped game.
// - kiRegen/startKi: how fast cards (and permanent stat growth) come online.
// - enemyHp/AtkScale: per-stage enemy growth (stage index 0-based).
// - enrage: after enrageStartSec, enemy attack grows enragePerSec each second
//   (capped at enrageCap) so stalling a battle is punished, not rewarded.
// - growthFullCards/growthLateMult: permanent stat gains from cards are full
//   for the first growthFullCards plays of a battle, then scaled by
//   growthLateMult. A slow defensive deck therefore cannot out-grow a fast
//   deck just by dragging the same battle out longer.
const BALANCE = {
  kiRegen: 0.72,
  startKi: 2,
  maxKi: 10,
  enemyHpScale: 0.05,
  enemyAtkScale: 0.03,
  bossAtkScale: 0.05,
  bossHpScale: 0.08,
  enrageStartSec: 9,
  enragePerSec: 0.04,
  enrageCap: 0.7,
  growthFullCards: 3,
  growthLateMult: 0.35,
  drawCostBase: 5,
  drawCostStep: 5,
  // Elite encounters must feel different, not just pay more: the elite lead
  // (and its escorts) get real stat multipliers, faster attacks, extra
  // defense and a much higher crit chance. Enemy crits exist for every
  // role; elites/bosses crit far more often and hit 1.6x on a crit.
  eliteHpMult: 1.18,
  eliteAtkMult: 1.12,
  eliteAspdMult: 1.1,
  eliteDefBonus: 1,
  escortHpMult: 1.08,
  escortAtkMult: 1.05,
  enemyCritChance: { normal: 0.05, tank: 0.04, elite: 0.12, boss: 0.10 },
  enemyCritMult: 1.5
};
const DECK_MIN_SIZE = 5;      // removal cannot shrink the deck below this
const CARD_REMOVE_COST = 15;  // stones to remove one card in prep
const CARD_MERGE_COUNT = 3;   // identical cards needed to merge
const CARD_MAX_TIER = 3;
const CARD_TIER_MULT = [1, 2.2, 4.8]; // effect multiplier per tier (index tier-1)
const CARD_REWARD_CHOICES = 3;
const CARD_REWARD_SKIP_STONES = 10;
const STARTER_DECK_MIN = 6;
const STARTER_DECK_MAX = 8;
// Weighted random pool across permanent and temporary cards.
const STARTER_CARD_POOL = [
  ['blade', 3], ['gale', 2], ['iron', 3], ['vital', 2],
  ['keen', 1], ['drain', 1], ['flame', 1], ['aegis', 2], ['draw', 2]
];
function pickWeightedCard(random) {
  const total = STARTER_CARD_POOL.reduce((sum, [, w]) => sum + w, 0);
  let roll = random() * total;
  for (const [id, weight] of STARTER_CARD_POOL) {
    roll -= weight;
    if (roll < 0) return id;
  }
  return STARTER_CARD_POOL[STARTER_CARD_POOL.length - 1][0];
}
function buildRandomStarterDeckIds(random = Math.random) {
  const size = STARTER_DECK_MIN +
    Math.floor(random() * (STARTER_DECK_MAX - STARTER_DECK_MIN + 1));
  const ids = Array.from({ length: size }, () => pickWeightedCard(random));
  // Keep the random deck playable and mixed: at least one permanent card,
  // one temporary card, one attack card, and one defense card.
  const requirements = [
    CARD_IDS.filter(id => CARD_DEFS[id].kind === 'permanent'),
    CARD_IDS.filter(id => CARD_DEFS[id].kind === 'temporary'),
    ['blade', 'keen', 'flame'],
    ['iron', 'aegis']
  ];
  for (const required of requirements) {
    if (ids.some(id => required.includes(id))) continue;
    const replacement = required[Math.floor(random() * required.length)];
    let replaceAt = ids.findIndex(id => requirements.every(group =>
      !group.includes(id) || ids.filter(x => group.includes(x)).length > 1));
    if (replaceAt < 0) replaceAt = Math.floor(random() * ids.length);
    ids[replaceAt] = replacement;
  }
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}


// Post-stage reward: distinct weighted choices so the pick is a real
// deckbuilding decision (add a new effect vs. stack toward a merge).
function pickCardRewardIds(random = Math.random) {
  const ids = [];
  let guard = 0;
  while (ids.length < CARD_REWARD_CHOICES && guard++ < 100) {
    const id = pickWeightedCard(random);
    if (!ids.includes(id)) ids.push(id);
  }
  for (const id of CARD_IDS) {
    if (ids.length >= CARD_REWARD_CHOICES) break;
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

const RELIC_DEFS = [

  { id: 'lantern', icon: '🏮' },

  { id: 'heartwood', icon: '🪵' },

  { id: 'feather', icon: '🪶' },   // +8%p hero crit chance (game.js)

  { id: 'souljar', icon: '🫙' },   // heal cards restore +50% (game.js)

  { id: 'windbell', icon: '🎐' },  // first paid draw each battle is free

  { id: 'dagger', icon: '🌙' },

  { id: 'ember', icon: '🕯️' },

  { id: 'moss', icon: '🍀' }

];


const ENEMY_ARCHETYPES = {
  goblin: { kind: 'goblin', role: 'normal', behavior: 'basic', sprite: 'mob_goblin', tint: 0, motion: 'charge', hp: 58, atk: 8, aspd: 0.52, def: 1, size: 1.0, reward: 3, minStage: 0, maxStage: 3, weight: 10 },
  moth: { kind: 'moth', role: 'normal', behavior: 'swift', sprite: 'mob_moth', tint: 0, motion: 'hover', hp: 52, atk: 10, aspd: 0.68, def: 0, size: 0.95, reward: 3, minStage: 0, maxStage: 4, weight: 10 },
  toad: { kind: 'toad', role: 'normal', behavior: 'venom', sprite: 'mob_toad', tint: 0, motion: 'hop', hp: 92, atk: 11, aspd: 0.44, def: 3, size: 1.15, reward: 5, minStage: 1, maxStage: 5, weight: 10 },
  wolf: { kind: 'wolf', role: 'normal', behavior: 'enrage', sprite: 'mob_wolf', tint: 0, motion: 'stalk', hp: 104, atk: 14, aspd: 0.72, def: 2, size: 1.1, reward: 6, minStage: 2, maxStage: 6, weight: 10 },
  mushroom: { kind: 'mushroom', role: 'normal', behavior: 'curse', sprite: 'mob_mushroom', tint: 0, motion: 'hop', hp: 88, atk: 12, aspd: 0.55, def: 2, size: 1.0, reward: 5, minStage: 2, maxStage: 6, weight: 10 },
  turtle: { kind: 'turtle', role: 'tank', behavior: 'shield', sprite: 'mob_turtle', tint: 0, motion: 'stomp', hp: 145, atk: 13, aspd: 0.42, def: 6, size: 1.2, reward: 8, minStage: 3, maxStage: 7, weight: 10 },
  sentinel: { kind: 'sentinel', role: 'elite', behavior: 'heavy', sprite: 'mob_sentinel', tint: 0, motion: 'float', hp: 195, atk: 16, aspd: 0.54, def: 5, size: 1.32, reward: 14, minStage: 3, maxStage: 8, weight: 1 },
  fox: { kind: 'fox', role: 'elite', behavior: 'evasive', sprite: 'mob_fox', tint: 0, motion: 'stalk', hp: 235, atk: 20, aspd: 0.78, def: 4, size: 1.3, reward: 16, minStage: 5, maxStage: 8, weight: 1 },
  boss: { kind: 'boss', role: 'boss', behavior: 'enrage', sprite: 'mob_boss', tint: 0, motion: 'stomp', hp: 460, atk: 25, aspd: 0.62, def: 7, size: 1.6, reward: 30, minStage: 8, maxStage: 8, weight: 1 },
  sproutling: { kind: 'sproutling', role: 'normal', behavior: 'regen', sprite: 'mob_sproutling', tint: 0, motion: 'hop', hp: 54, atk: 8, aspd: 0.5, def: 0, size: 0.94, reward: 4, minStage: 0, maxStage: 2, weight: 10 },
  dewfox: { kind: 'dewfox', role: 'normal', behavior: 'swift', sprite: 'mob_dewfox', tint: 0, motion: 'stalk', hp: 71, atk: 10, aspd: 0.63, def: 2, size: 1.05, reward: 4, minStage: 0, maxStage: 3, weight: 10 },
  barkbeetle: { kind: 'barkbeetle', role: 'tank', behavior: 'shield', sprite: 'mob_barkbeetle', tint: 0, motion: 'stomp', hp: 133, atk: 15, aspd: 0.43, def: 5, size: 1.25, reward: 7, minStage: 0, maxStage: 3, weight: 6 },
  lanternmoth: { kind: 'lanternmoth', role: 'normal', behavior: 'burst', sprite: 'mob_lanternmoth', tint: 0, motion: 'hover', hp: 59, atk: 9, aspd: 0.55, def: 0, size: 1.01, reward: 4, minStage: 0, maxStage: 4, weight: 10 },
  mudfrog: { kind: 'mudfrog', role: 'normal', behavior: 'venom', sprite: 'mob_mudfrog', tint: 0, motion: 'hop', hp: 84, atk: 12, aspd: 0.51, def: 2, size: 0.99, reward: 5, minStage: 1, maxStage: 4, weight: 10 },
  thornrat: { kind: 'thornrat', role: 'normal', behavior: 'swift', sprite: 'mob_thornrat', tint: 0, motion: 'stalk', hp: 78, atk: 9, aspd: 0.64, def: 1, size: 0.97, reward: 5, minStage: 1, maxStage: 4, weight: 10 },
  mossgolem: { kind: 'mossgolem', role: 'tank', behavior: 'regen', sprite: 'mob_mossgolem', tint: 0, motion: 'stomp', hp: 149, atk: 14, aspd: 0.44, def: 4, size: 1.17, reward: 8, minStage: 1, maxStage: 5, weight: 6 },
  rainspirit: { kind: 'rainspirit', role: 'normal', behavior: 'siphon', sprite: 'mob_rainspirit', tint: 0, motion: 'hover', hp: 66, atk: 13, aspd: 0.56, def: 2, size: 1.06, reward: 5, minStage: 1, maxStage: 5, weight: 10 },
  rootserpent: { kind: 'rootserpent', role: 'normal', behavior: 'venom', sprite: 'mob_rootserpent', tint: 0, motion: 'slither', hp: 91, atk: 11, aspd: 0.52, def: 1, size: 1.04, reward: 6, minStage: 2, maxStage: 5, weight: 10 },
  stonecrab: { kind: 'stonecrab', role: 'tank', behavior: 'shield', sprite: 'mob_stonecrab', tint: 0, motion: 'stomp', hp: 171, atk: 16, aspd: 0.49, def: 4, size: 1.24, reward: 9, minStage: 2, maxStage: 6, weight: 6 },
  mistdeer: { kind: 'mistdeer', role: 'normal', behavior: 'evasive', sprite: 'mob_mistdeer', tint: 0, motion: 'stomp', hp: 79, atk: 10, aspd: 0.61, def: 2, size: 1.0, reward: 6, minStage: 2, maxStage: 6, weight: 10 },
  sporebat: { kind: 'sporebat', role: 'normal', behavior: 'curse', sprite: 'mob_sporebat', tint: 0, motion: 'hover', hp: 73, atk: 12, aspd: 0.57, def: 1, size: 0.98, reward: 6, minStage: 2, maxStage: 6, weight: 10 },
  emberimp: { kind: 'emberimp', role: 'normal', behavior: 'burst', sprite: 'mob_emberimp', tint: 0, motion: 'charge', hp: 98, atk: 14, aspd: 0.53, def: 0, size: 0.96, reward: 7, minStage: 3, maxStage: 6, weight: 10 },
  bogwitch: { kind: 'bogwitch', role: 'elite', behavior: 'curse', sprite: 'mob_bogwitch', tint: 0, motion: 'float', hp: 291, atk: 23, aspd: 0.7, def: 5, size: 1.26, reward: 17, minStage: 3, maxStage: 7, weight: 3 },
  ironboar: { kind: 'ironboar', role: 'tank', behavior: 'heavy', sprite: 'mob_ironboar', tint: 0, motion: 'stomp', hp: 181, atk: 17, aspd: 0.46, def: 5, size: 1.27, reward: 10, minStage: 3, maxStage: 7, weight: 6 },
  graveowl: { kind: 'graveowl', role: 'normal', behavior: 'evasive', sprite: 'mob_graveowl', tint: 0, motion: 'hover', hp: 80, atk: 10, aspd: 0.58, def: 0, size: 1.03, reward: 7, minStage: 3, maxStage: 7, weight: 10 },
  bloodvine: { kind: 'bloodvine', role: 'normal', behavior: 'drain', sprite: 'mob_bloodvine', tint: 0, motion: 'slither', hp: 105, atk: 13, aspd: 0.54, def: 2, size: 1.01, reward: 8, minStage: 4, maxStage: 7, weight: 10 },
  ashwolf: { kind: 'ashwolf', role: 'normal', behavior: 'enrage', sprite: 'mob_ashwolf', tint: 0, motion: 'stalk', hp: 99, atk: 15, aspd: 0.5, def: 1, size: 0.99, reward: 8, minStage: 4, maxStage: 8, weight: 10 },
  bellwraith: { kind: 'bellwraith', role: 'elite', behavior: 'siphon', sprite: 'mob_bellwraith', tint: 0, motion: 'hover', hp: 311, atk: 24, aspd: 0.67, def: 3, size: 1.29, reward: 18, minStage: 4, maxStage: 8, weight: 3 },
  swampking: { kind: 'swampking', role: 'elite', behavior: 'venom', sprite: 'mob_swampking', tint: 0, motion: 'hop', hp: 305, atk: 26, aspd: 0.63, def: 5, size: 1.27, reward: 18, minStage: 4, maxStage: 8, weight: 3 },
  moonrabbit: { kind: 'moonrabbit', role: 'normal', behavior: 'swift', sprite: 'mob_moonrabbit', tint: 0, motion: 'hop', hp: 112, atk: 12, aspd: 0.55, def: 1, size: 1.06, reward: 9, minStage: 5, maxStage: 8, weight: 10 },
  crystalstag: { kind: 'crystalstag', role: 'elite', behavior: 'shield', sprite: 'mob_crystalstag', tint: 0, motion: 'stomp', hp: 342, atk: 27, aspd: 0.55, def: 3, size: 1.36, reward: 19, minStage: 5, maxStage: 8, weight: 3 },
  nightpanther: { kind: 'nightpanther', role: 'normal', behavior: 'burst', sprite: 'mob_nightpanther', tint: 0, motion: 'stalk', hp: 100, atk: 16, aspd: 0.64, def: 2, size: 1.02, reward: 9, minStage: 5, maxStage: 8, weight: 10 },
  plaguemoth: { kind: 'plaguemoth', role: 'normal', behavior: 'venom', sprite: 'mob_plaguemoth', tint: 0, motion: 'hover', hp: 94, atk: 13, aspd: 0.6, def: 1, size: 1.0, reward: 9, minStage: 5, maxStage: 8, weight: 10 },
  rootknight: { kind: 'rootknight', role: 'elite', behavior: 'heavy', sprite: 'mob_rootknight', tint: 0, motion: 'charge', hp: 374, atk: 30, aspd: 0.6, def: 3, size: 1.3, reward: 20, minStage: 6, maxStage: 8, weight: 3 },
  inkserpent: { kind: 'inkserpent', role: 'normal', behavior: 'curse', sprite: 'mob_inkserpent', tint: 0, motion: 'slither', hp: 113, atk: 13, aspd: 0.52, def: 2, size: 0.96, reward: 10, minStage: 6, maxStage: 8, weight: 10 },
  frostmoth: { kind: 'frostmoth', role: 'normal', behavior: 'curse', sprite: 'mob_frostmoth', tint: 0, motion: 'hover', hp: 107, atk: 15, aspd: 0.65, def: 1, size: 0.94, reward: 10, minStage: 6, maxStage: 8, weight: 10 },
  obsidianturtle: { kind: 'obsidianturtle', role: 'tank', behavior: 'shield', sprite: 'mob_obsidianturtle', tint: 0, motion: 'stomp', hp: 245, atk: 21, aspd: 0.45, def: 4, size: 1.27, reward: 13, minStage: 6, maxStage: 8, weight: 6 },
  soulharvester: { kind: 'soulharvester', role: 'elite', behavior: 'drain', sprite: 'mob_soulharvester', tint: 0, motion: 'hover', hp: 400, atk: 29, aspd: 0.61, def: 5, size: 1.35, reward: 21, minStage: 7, maxStage: 8, weight: 3 },
  thornqueen: { kind: 'thornqueen', role: 'elite', behavior: 'thorns', sprite: 'mob_thornqueen', tint: 0, motion: 'float', hp: 394, atk: 31, aspd: 0.57, def: 4, size: 1.33, reward: 21, minStage: 7, maxStage: 8, weight: 3 },
  voidfox: { kind: 'voidfox', role: 'elite', behavior: 'evasive', sprite: 'mob_voidfox', tint: 0, motion: 'stalk', hp: 388, atk: 28, aspd: 0.7, def: 3, size: 1.31, reward: 21, minStage: 7, maxStage: 8, weight: 3 },
  ancienttreant: { kind: 'ancienttreant', role: 'elite', behavior: 'regen', sprite: 'mob_ancienttreant', tint: 0, motion: 'stomp', hp: 405, atk: 30, aspd: 0.66, def: 5, size: 1.29, reward: 21, minStage: 7, maxStage: 8, weight: 3 },
  shadowimp: { kind: 'shadowimp', role: 'normal', behavior: 'evasive', sprite: 'mob_shadowimp', tint: 0, motion: 'charge', hp: 69, atk: 12, aspd: 0.58, def: 1, size: 0.95, reward: 4, minStage: 0, maxStage: 8, weight: 10 },
  goldbeetle: { kind: 'goldbeetle', role: 'normal', behavior: 'shield', sprite: 'mob_goldbeetle', tint: 0, motion: 'stalk', hp: 71, atk: 10, aspd: 0.54, def: 0, size: 1.06, reward: 5, minStage: 1, maxStage: 8, weight: 10 },
  windsparrow: { kind: 'windsparrow', role: 'normal', behavior: 'swift', sprite: 'mob_windsparrow', tint: 0, motion: 'hover', hp: 57, atk: 11, aspd: 0.5, def: 2, size: 1.04, reward: 4, minStage: 0, maxStage: 8, weight: 10 },
  pondspirit: { kind: 'pondspirit', role: 'normal', behavior: 'regen', sprite: 'mob_pondspirit', tint: 0, motion: 'hover', hp: 74, atk: 8, aspd: 0.63, def: 1, size: 1.02, reward: 4, minStage: 0, maxStage: 8, weight: 10 },
  cindertoad: { kind: 'cindertoad', role: 'normal', behavior: 'burst', sprite: 'mob_cindertoad', tint: 0, motion: 'hop', hp: 92, atk: 12, aspd: 0.59, def: 0, size: 1.0, reward: 7, minStage: 3, maxStage: 8, weight: 10 },
  gloomshroom: { kind: 'gloomshroom', role: 'normal', behavior: 'curse', sprite: 'mob_gloomshroom', tint: 0, motion: 'hop', hp: 78, atk: 14, aspd: 0.55, def: 2, size: 0.98, reward: 6, minStage: 2, maxStage: 8, weight: 10 },
  stormhawk: { kind: 'stormhawk', role: 'normal', behavior: 'swift', sprite: 'mob_stormhawk', tint: 0, motion: 'hover', hp: 88, atk: 12, aspd: 0.51, def: 1, size: 0.96, reward: 8, minStage: 4, maxStage: 8, weight: 10 },
  bonebell: { kind: 'bonebell', role: 'elite', behavior: 'thorns', sprite: 'mob_bonebell', tint: 0, motion: 'float', hp: 349, atk: 28, aspd: 0.68, def: 3, size: 1.26, reward: 19, minStage: 5, maxStage: 8, weight: 3 },
  elderroot: { kind: 'elderroot', role: 'elite', behavior: 'enrage', sprite: 'mob_elderroot', tint: 0, motion: 'stomp', hp: 423, atk: 30, aspd: 0.64, def: 5, size: 1.37, reward: 22, minStage: 8, maxStage: 8, weight: 3 }
};

const ENEMY_IDS = Object.keys(ENEMY_ARCHETYPES);


const ENCOUNTERS = [

  { type: 'normal', stones: 32, count: 2, enemies: ['goblin'] },

  { type: 'normal', stones: 36, count: 2, enemies: ['moth', 'goblin'] },

  { type: 'event', stones: 40, count: 2, enemies: ['toad'] },

  { type: 'elite', stones: 62, count: 2, enemies: ['sentinel'] },

  { type: 'normal', stones: 44, count: 3, enemies: ['wolf', 'moth'] },

  { type: 'event', stones: 48, count: 3, enemies: ['mushroom', 'wolf'] },

  { type: 'elite', stones: 72, count: 2, enemies: ['fox'] },

  { type: 'normal', stones: 55, count: 3, enemies: ['turtle', 'goblin'] },

  { type: 'boss', stones: 100, count: 3, enemies: ['boss'] }

];


// Weighted stage pool: every archetype declares minStage/maxStage/role/weight.
// Boss stage always leads with the boss, then draws two late-stage adds.
function pickEncounterEnemies(enc, stageIndex) {
  const eligible = ENEMY_IDS.map(id => ENEMY_ARCHETYPES[id])
    .filter(a => a.role !== 'boss' && stageIndex >= a.minStage && stageIndex <= a.maxStage);
  const picked = [];
  const draw = roles => {
    const pool = eligible.filter(a => roles.includes(a.role) && !picked.includes(a.kind));
    const source = pool.length ? pool : eligible.filter(a => !picked.includes(a.kind));
    if (!source.length) return null;
    let total = source.reduce((sum, a) => sum + a.weight, 0);
    let roll = Math.random() * total;
    for (const a of source) { roll -= a.weight; if (roll <= 0) return a.kind; }
    return source[source.length - 1].kind;
  };
  if (enc.type === 'boss') picked.push('boss');
  else if (enc.type === 'elite') { const elite = draw(['elite']); if (elite) picked.push(elite); }
  while (picked.length < (enc.count || enc.enemies.length)) {
    const kind = draw(enc.type === 'elite' || enc.type === 'boss' ? ['normal', 'tank'] : ['normal', 'tank', 'elite']);
    if (!kind) break;
    picked.push(kind);
  }
  return picked.length ? picked : [...enc.enemies];
}


function unownedStoryRelics(s) {
  const owned = new Set(s.relics.map(r => r.id));
  return RELIC_DEFS.filter(r => !owned.has(r.id));
}

function applyStoryChoice(s, stageIdx, choiceIdx) {

  const ev = T().story[stageIdx];

  const ch = ev.choices[choiceIdx];

  // Every story choice is a different kind of reward (stones vs relic vs
  // heal) so the pick is a real decision. No choice grants permanent
  // stats: permanent growth comes from cards only.
  if (stageIdx === 2) {

    if (choiceIdx === 0) { s.stones += 35; return ch.r(); }

    const pool = unownedStoryRelics(s);
    if (!pool.length) {
      const restored = Math.min(40, Math.max(0, s.stats.maxHp - s.hp));
      s.hp += restored;
      return T().storyRelicHealed(Math.round(restored));
    }
    const relic = pool[Math.floor(Math.random() * pool.length)];
    s.relics.push(relic);
    return ch.r(`${relic.icon} ${T().relics[relic.id].name}`);

  }

  if (stageIdx === 5) {

    if (choiceIdx === 0) { s.hp = Math.max(1, s.hp - 18); s.stones += 45; return ch.r(); }

    s.hp = Math.min(s.stats.maxHp, s.hp + 40); return ch.r();

  }

  if (stageIdx === 8) {

    if (choiceIdx === 0) { s.stones += 50; return ch.r(); }

    s.hp = s.stats.maxHp; return ch.r();

  }

  return '';

}


/* ================= MODES: SCENARIO / ENDLESS / ABYSS ================= */
// Scenario: the 9-stage story. Endless: infinite stages, enemies grow a
// fixed % every stage and a boss appears every 5th stage. Abyss: 10 stages
// unlocked by the scenario ending; each stage adds an ally penalty rule
// plus a fixed enemy buff.
const MODES = {
  scenario: { stages: 9 },
  endless: { stages: Infinity, enemyGrowth: 0.08, bossEvery: 5 },
  abyss: { stages: 10, enemyBuffPerStage: 0.08 }
};

// Abyss ally penalties, one per stage (enemy buff is separate, see
// abyssEnemyMult). Only the listed knob is penalised each stage.
const ABYSS_RULES = [
  { id: 'kiSlow',     kiRegenMult: 0.85 },
  { id: 'tempWeak',   tempMult: 0.7 },
  { id: 'growthWeak', growthMult: 0.7 },
  { id: 'hpCap',      startHpCapMult: 0.85 },
  { id: 'drawPricey', paidDrawMult: 2 },
  { id: 'enrageFast', enrageStartSec: 6 },
  { id: 'handSmall',  handSize: 4 },
  { id: 'shieldWeak', shieldMult: 0.5 },
  { id: 'atkWeak',    heroAtkMult: 0.85 },
  { id: 'abyssCore',  kiRegenMult: 0.75, growthMult: 0.75 }
];
function abyssRule(stageIndex) {
  return ABYSS_RULES[Math.min(stageIndex, ABYSS_RULES.length - 1)];
}
// Enemy buff in abyss: +8% compounding per stage (stage 1 = x1.08).
function abyssEnemyMult(stageIndex) {
  return Math.pow(1 + MODES.abyss.enemyBuffPerStage, stageIndex + 1);
}
// Endless enemies: +8% compounding per stage (stage 1 = x1.00).
function endlessEnemyMult(stageIndex) {
  return Math.pow(1 + MODES.endless.enemyGrowth, stageIndex);
}

function getEncounter(mode, stageIndex) {
  if (mode === 'scenario') return ENCOUNTERS[stageIndex];
  if (mode === 'endless') {
    const n = stageIndex + 1;
    if (n % MODES.endless.bossEvery === 0) {
      return { type: 'boss', stones: 70 + stageIndex * 4, count: 3, enemies: ['boss'] };
    }
    if (n % MODES.endless.bossEvery === 3) {
      return { type: 'elite', stones: 55 + stageIndex * 3, count: 2, enemies: ['sentinel'] };
    }
    return { type: 'normal', stones: 34 + stageIndex * 3,
             count: stageIndex >= 9 ? 3 : 2, enemies: ['goblin'] };
  }
  // abyss: 10 stages, elite at 3/7, boss at 5/10
  const n = stageIndex + 1;
  if (n === 5 || n === 10) return { type: 'boss', stones: 90 + stageIndex * 6, count: 3, enemies: ['boss'] };
  if (n === 3 || n === 7) return { type: 'elite', stones: 70 + stageIndex * 4, count: 2, enemies: ['sentinel'] };
  return { type: 'normal', stones: 44 + stageIndex * 4, count: 3, enemies: ['wolf'] };
}

// Which pre-made boss illustration (and hue cycle past 50) a boss uses.
function bossArtFor(mode, stageIndex) {
  if (mode === 'endless') {
    const bossNo = Math.floor(stageIndex / MODES.endless.bossEvery); // 0-based
    return { key: 'boss' + String((bossNo % BOSS_ART_COUNT) + 1).padStart(2, '0'),
             hue: (Math.floor(bossNo / BOSS_ART_COUNT) * 47) % 360, no: bossNo + 1 };
  }
  if (mode === 'abyss') {
    const no = stageIndex >= 9 ? 50 : 41;
    return { key: 'boss' + String(no).padStart(2, '0'), hue: 0, no };
  }
  return null; // scenario keeps the original boss art
}

// Per-stage dedicated background illustration: 9 unique stage paintings
// (bg_stage1..9), no hue rotate / tint derivatives. Endless cycles the 9,
// abyss walks them in reverse toward the blood-moon forest.
function stageBg(mode, stageIndex) {
  const order = mode === 'abyss'
    ? [8, 7, 6, 5, 4, 3, 2, 1, 0, 8]
    : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return { biome: order[stageIndex % order.length], hue: 0, tint: null };
}
