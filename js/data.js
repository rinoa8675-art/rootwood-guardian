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

  sweep: `<svg viewBox="0 0 24 24" fill="none" stroke="#ff9a5c" stroke-width="2.2" stroke-linecap="round"><path d="M3 18c6-1 12-6 15-13"/><path d="M3 12c5 0 10-3 13-8"/><path d="M6 21c6 0 12-4 15-10"/></svg>`,

  snipe: `<svg viewBox="0 0 24 24" fill="none" stroke="#8ef2cb" stroke-width="2.2" stroke-linecap="round"><circle cx="15" cy="9" r="5"/><path d="M15 2v4M15 12v4M8 9h4M18 9h4"/><path d="M3 21L12 12"/></svg>`,

  draw: `<svg viewBox="0 0 24 24" fill="none" stroke="#8ef2cb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="12" height="15" rx="2"/><path d="M8 6V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-2"/></svg>`,

  focus: `<svg viewBox="0 0 24 24" fill="none" stroke="#ffd166" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6" fill="#ffd166"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`,

  fang: `<svg viewBox="0 0 24 24" fill="#ff8fa3" stroke="#ffe0e6" stroke-width="1.6" stroke-linejoin="round"><path d="M5 3h6l-1.5 13L7 21 5.8 10z"/><path d="M14 3h5l-1 9-2.2 4L14.6 9z"/></svg>`,

  leech: `<svg viewBox="0 0 24 24" fill="#c9184a" stroke="#ffb3c6" stroke-width="1.6"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><path d="M12 8v8M8.5 12h7" stroke="#ffe0e6" stroke-width="2" stroke-linecap="round"/></svg>`,

  shade: `<svg viewBox="0 0 24 24" fill="#b8c0ff" stroke="#e0e4ff" stroke-width="1.6" stroke-linejoin="round"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z"/></svg>`,

  briar: `<svg viewBox="0 0 24 24" fill="none" stroke="#95d5b2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22V8"/><path d="M12 14l-6-4M12 11l6-4M12 8L8 3M12 8l4-5"/></svg>`,

  lance: `<svg viewBox="0 0 24 24" fill="none" stroke="#caf0f8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21L17 7"/><path d="M14 3l7 7-6 1-2-6z" fill="#caf0f8"/></svg>`,

  spring: `<svg viewBox="0 0 24 24" fill="none" stroke="#90e0a8" stroke-width="2.2" stroke-linecap="round"><path d="M4 18c4-8 12-8 16 0"/><path d="M7 18c3-5 7-5 10 0"/><circle cx="12" cy="7" r="2.4" fill="#90e0a8"/></svg>`,

  chain: `<svg viewBox="0 0 24 24" fill="#ffe14d" stroke="#fff3b0" stroke-width="1.4" stroke-linejoin="round"><polygon points="13 2 4 14 11 14 9 22 20 9 13 9"/></svg>`,

  frost: `<svg viewBox="0 0 24 24" fill="none" stroke="#a9d6e5" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M4 6l16 12M20 6L4 18M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3"/></svg>`,

  venom: `<svg viewBox="0 0 24 24" fill="#95d13d" stroke="#e9ffb0" stroke-width="1.6"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><circle cx="10" cy="14" r="1.6" fill="#2d4a0e"/><circle cx="14.5" cy="17" r="1.2" fill="#2d4a0e"/></svg>`,

  cleanse: `<svg viewBox="0 0 24 24" fill="none" stroke="#8ef2cb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2 5 5 .7-3.6 3.5.9 5.1L12 14.8 7.7 17.3l.9-5.1L5 8.7 10 8z"/></svg>`,

  magic: `<svg viewBox="0 0 24 24" fill="#c77dff" stroke="#e0aaff" stroke-width="1.6" stroke-linejoin="round"><path d="M12 2l2.4 6.2L21 9l-5 4.4 1.5 6.6L12 16.5 6.5 20 8 13.4 3 9l6.6-.8z"/></svg>`,

  manastone: `<svg viewBox="0 0 24 24" fill="#9d4edd" stroke="#e0aaff" stroke-width="1.6" stroke-linejoin="round"><polygon points="12 2 20 9 12 22 4 9"/><path d="M4 9h16M12 2L8.5 9 12 22 15.5 9z" fill="none" stroke="#e0aaff"/></svg>`,

  kiburst: `<svg viewBox="0 0 24 24" fill="none" stroke="#f5cc53" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="5" fill="#f5cc53"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>`

};


/* ================= CARD & RELIC MECHANICS ================= */

const CARD_DEFS = {
  // Cards are split by kind. A permanent card only raises one permanent
  // stat; a temporary card only applies one immediate battle effect.
  blade: { id: 'blade', rarity: 'common', kind: 'permanent', cost: 20, color: '#dc4c59', stat: { atk: 1 } },
  gale:  { id: 'gale',  rarity: 'rare', kind: 'permanent', cost: 20, color: '#57c268', stat: { aspd: 0.01 } },
  iron:  { id: 'iron',  rarity: 'common', kind: 'permanent', cost: 20, color: '#708ca8', stat: { def: 2 } },
  vital: { id: 'vital', rarity: 'common', kind: 'permanent', cost: 20, color: '#eb637c', stat: { maxHp: 4 } },
  focus: { id: 'focus', rarity: 'common', kind: 'permanent', cost: 20, color: '#ffd166', stat: { crit: 1 } },
  fang:  { id: 'fang',  rarity: 'rare', kind: 'permanent', cost: 30, color: '#ff8fa3', stat: { critDmg: 5 } },
  leech: { id: 'leech', rarity: 'common', kind: 'permanent', cost: 20, color: '#c9184a', stat: { ls: 1 } },
  shade: { id: 'shade', rarity: 'common', kind: 'permanent', cost: 20, color: '#8d99f2', stat: { evade: 1 } },
  briar: { id: 'briar', rarity: 'common', kind: 'permanent', cost: 20, color: '#52b788', stat: { thorns: 1 } },
  lance: { id: 'lance', rarity: 'rare', kind: 'permanent', cost: 30, color: '#7cc7ff', stat: { pierce: 3 } },
  spring:{ id: 'spring',rarity: 'rare', kind: 'permanent', cost: 30, color: '#90e0a8', stat: { maxKi: 5 } },
  manastone:{ id: 'manastone', rarity: 'common', kind: 'permanent', cost: 20, color: '#9d4edd', stat: { magic: 1 } },
  // Execute replaces the old flat 'damage' card, which was just a second
  // basic attack: it hunts the lowest-HP enemy and hits 3x at <=35% HP,
  // so timing/target choice is the point, not raw numbers.
  keen:  { id: 'keen',  rarity: 'common', kind: 'temporary', cost: 20, color: '#f09b38', temp: { type: 'execute', value: 10 }, element: 'physical' },
  drain: { id: 'drain', rarity: 'common', kind: 'temporary', cost: 20, color: '#a864bd', temp: { type: 'heal', value: 8 } },
  flame: { id: 'flame', rarity: 'rare', kind: 'temporary', cost: 30, color: '#e86b38', temp: { type: 'burn', value: 4 }, element: 'fire' },
  venom: { id: 'venom', rarity: 'common', kind: 'temporary', cost: 20, color: '#95d13d', temp: { type: 'poison', value: 3 }, element: 'poison' },
  aegis: { id: 'aegis', rarity: 'common', kind: 'temporary', cost: 20, color: '#ebd45c', temp: { type: 'shield', value: 12 } },
  sweep: { id: 'sweep', rarity: 'epic', kind: 'temporary', cost: 30, color: '#ff9a5c', temp: { type: 'aoe', value: 10 }, element: 'physical' },
  snipe: { id: 'snipe', rarity: 'epic', kind: 'temporary', cost: 20, color: '#5fd4a8', temp: { type: 'back', value: 20 }, element: 'physical' },
  chain: { id: 'chain', rarity: 'rare', kind: 'temporary', cost: 30, color: '#ffe14d', temp: { type: 'chain', value: 8 }, element: 'lightning' },
  frost: { id: 'frost', rarity: 'rare', kind: 'temporary', cost: 30, color: '#a9d6e5', temp: { type: 'freeze', value: 2 }, element: 'ice' },
  kiburst:{ id: 'kiburst', rarity: 'common', kind: 'temporary', cost: 20, color: '#f5cc53', temp: { type: 'ki', value: 15 } },
  cleanse:{ id: 'cleanse', rarity: 'common', kind: 'temporary', cost: 20, color: '#8ef2cb', temp: { type: 'cleanse', value: 0 } },
  // Magic damage scales ONLY with the magic stat (value = % of magic),
  // never with attack: a magic build is a separate deck direction.
  magic: { id: 'magic', rarity: 'rare', kind: 'temporary', cost: 30, color: '#c77dff', temp: { type: 'magic', value: 100 } },
  draw:  { id: 'draw',  rarity: 'rare', kind: 'temporary', cost: 10, color: '#5fd4a8', temp: { type: 'draw', value: 2 } }
};

const CARD_IDS = Object.keys(CARD_DEFS);

// Deckbuilding loop: start from a random 6-8 card base deck, then after
// every cleared stage pick 1 of 3 reward cards to add, remove cards for
// stones, and merge 3 identical cards (same kind + tier) into one card of
// the next tier. Permanent cards raise one stat; temporary cards apply
// one immediate effect. A card never does both, at any tier. There is no
// post-battle permanent-stat reward choice: growth comes from cards.
// No free refill: playing a card does NOT draw a replacement. New cards
// come from spending ki to draw (Racine-style: ki regen is the limiter,
// not stones) or from playing a draw card.
const HAND_SIZE = 6; // fixed 6 hand slots; dock height never changes with hand count

// Single source of truth for combat pacing. game.js and tools/balance-sim.js
// both read these, so simulation numbers match the shipped game.
// - kiRegen/startKi: how fast cards (and permanent stat growth) come online.
// - enemyHp/AtkScale: per-stage enemy growth (stage index 0-based).
// - enrage: after enrageStartSec, enemy attack grows enragePerSec each second
//   (capped at enrageCap) so stalling a battle is punished, not rewarded.
// - Permanent cards always apply exactly the value printed on the card.
//   (Previously gains after the 5th permanent card of a battle were cut to
//   35% without changing the card text: iron showed def +3 but gave +1.
//   Removed 2026-12-22; enemyHp/AtkScale were raised to keep the clear
//   rate: good-deck ~7.6%, random-reward ~1.4% in 500 seeded sim runs.)
const BALANCE = {
  kiRegen: 10, // ki scale x10: draw costs 10 ki, a normal card 20
  startKi: 30,
  maxKi: 100,
  enemyHpScale: 0.11,
  enemyAtkScale: 0.03,
  bossAtkScale: 0.05,
  bossHpScale: 0.08,
  enrageStartSec: 16,
  enragePerSec: 0.02,
  enrageCap: 1.2,
  growthFullCards: 5,
  growthLateMult: 1, // displayed permanent value is always applied in full (2026-12-22 fix); enemy scales above compensate
  // Card refill costs ki, never stones. Ki regen (0.9/s) is what stops
  // infinite cycling: draw (1) + play (usually 2) = ~3s per card.
  kiDrawCost: 10,
  kiDrawCards: 1,
  // Wave defense: a node is split into timed waves. The next wave arrives
  // on the clock whether or not the current one is cleared, so slow kills
  // stack up into simultaneous attackers. Every arrived enemy can attack;
  // stalling also feeds the enrage buff above. Clearing a wave early pulls
  // the next wave in after a short breather instead of rewarding waiting.
  waveSize: 5,
  waveAliveCap: 12,
  waveIntervalSec: 16,
  waveIntervalMinSec: 9,
  waveSpawnGapSec: 0.9,
  waveBreatherSec: 2.0,
  waveBuffPerWave: 0.06,
  rangedStopBonus: 118,
  rangedProjectileSec: 0.55,
  intensityPerSpawn: 0.025,
  intensityCap: 0.55,
  fodderHpMult: { normal: 0.55, tank: 0.8, elite: 1, boss: 1 },
  enemyAtkMult: 0.24,
  earlyRampLayers: 6,
  // Difficulty curve (2026-12-22, tools/balance-sim.js seeded runs):
  // the early floor is higher so the first node cannot be cleared
  // without playing cards, but the ramp is longer and the base slope
  // lower, so layers 7-16 are easier than before (no mid-run wall).
  // The late kinks start later and bite much harder, so pressure
  // keeps rising after layer 19 instead of flattening out once the
  // deck snowballs: vs the previous curve, enemy HP/ATK scale is
  // ~1.2/1.5x at layer 0, ~0.9/0.8x at layer 10, ~1.0x at layer 19
  // and ~1.6/1.6x at layer 29. A good deck clears; a random one
  // almost never does.
  lateStartLayer: 11, lateHpPerLayer: 0.008, lateAtkPerLayer: 0.004,
  late2StartLayer: 19, late2HpPerLayer: 0.016, late2AtkPerLayer: 0.010,
  earlyAtkMult: 0.32,
  earlyHpMult: 0.62,
  // Basic attack is single-target only. Multi-target hits come from
  // strategy cards (aoe/back) so deck choices matter against waves.
  cleaveMults: [],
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
const CARD_REWARD_REROLL_COST = 10; // stones for one reward reroll per reward (vs remove 15)
const STARTER_DECK_MIN = 6;
const STARTER_DECK_MAX = 8;
// Weighted random pool across permanent and temporary cards.
// Rarity gating: advanced-function cards (rare: gale/flame/draw,
// epic: sweep/snipe strategy cards) are extremely unlikely in the
// starter pack and early rewards, and only reach full weight deep
// into a run. Layer 0 multipliers: common 1, rare 0.04, epic 0.01
// (a 7-card starter pack holds an epic about 0.7% of the time).
const STARTER_CARD_POOL = [
  ['blade', 3], ['gale', 2], ['iron', 3], ['vital', 2],
  ['focus', 2], ['fang', 1], ['leech', 2], ['shade', 2], ['briar', 2],
  ['lance', 1], ['spring', 1], ['manastone', 2],
  ['keen', 2], ['venom', 2], ['drain', 2], ['flame', 1], ['aegis', 2], ['sweep', 1],
  ['snipe', 1], ['chain', 1], ['frost', 1], ['kiburst', 2], ['cleanse', 1], ['magic', 1], ['draw', 2]
];
const CARD_RARITY_GATE = {
  common: { start: 1, perLayer: 0 },
  rare:   { start: 0.04, perLayer: 0.12 },
  epic:   { start: 0.01, perLayer: 0.09 }
};
function cardRarityMult(id, layer = 0) {
  const gate = CARD_RARITY_GATE[CARD_DEFS[id].rarity] || CARD_RARITY_GATE.common;
  return Math.min(1, gate.start + Math.max(0, layer) * gate.perLayer);
}
function cardWeightAtLayer(id, layer = 0) {
  const entry = STARTER_CARD_POOL.find(([pid]) => pid === id);
  return (entry ? entry[1] : 1) * cardRarityMult(id, layer);
}
function pickWeightedCard(random, layer = 0, onlyIds = null) {
  const pool = STARTER_CARD_POOL.filter(([id]) => !onlyIds || onlyIds.includes(id));
  const total = pool.reduce((sum, [id]) => sum + cardWeightAtLayer(id, layer), 0);
  let roll = random() * total;
  for (const [id] of pool) {
    roll -= cardWeightAtLayer(id, layer);
    if (roll < 0) return id;
  }
  return pool[pool.length - 1][0];
}
function buildRandomStarterDeckIds(random = Math.random) {
  const size = STARTER_DECK_MIN +
    Math.floor(random() * (STARTER_DECK_MAX - STARTER_DECK_MIN + 1));
  // Diversity: repeats are heavily damped and capped at 2 copies, so a
  // 6-8 card pack is mostly distinct cards (new stat/temp cards included)
  // instead of 3-4 copies of the same basic card.
  const ids = [];
  while (ids.length < size) {
    const counts = {};
    ids.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
    const pool = STARTER_CARD_POOL.filter(([id]) => (counts[id] || 0) < 2);
    const weightOf = id => cardWeightAtLayer(id, 0) * (counts[id] ? 0.18 : 1);
    const total = pool.reduce((sum, [id]) => sum + weightOf(id), 0);
    let roll = random() * total, picked = pool[pool.length - 1][0];
    for (const [id] of pool) { roll -= weightOf(id); if (roll < 0) { picked = id; break; } }
    ids.push(picked);
  }
  // Keep the random deck playable and mixed: at least one permanent card,
  // one temporary card, one attack card, and one defense card.
  const requirements = [
    CARD_IDS.filter(id => CARD_DEFS[id].kind === 'permanent'),
    CARD_IDS.filter(id => CARD_DEFS[id].kind === 'permanent'),
    CARD_IDS.filter(id => CARD_DEFS[id].kind === 'temporary'),
    CARD_IDS.filter(id => CARD_DEFS[id].kind === 'temporary'),
    ['blade', 'focus', 'fang', 'lance', 'keen', 'flame', 'venom', 'sweep', 'snipe', 'chain'],
    ['iron', 'aegis', 'shade', 'briar', 'vital']
  ];
  const seenGroups = new Map();
  for (const required of requirements) {
    const groupKey = required.join(',');
    const need = (seenGroups.get(groupKey) || 0) + 1;
    seenGroups.set(groupKey, need);
    if (ids.filter(id => required.includes(id)).length >= need) continue;
    const replacement = pickWeightedCard(random, 0, required);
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
function pickCardRewardIds(random = Math.random, layer = 0) {
  const ids = [];
  let guard = 0;
  while (ids.length < CARD_REWARD_CHOICES && guard++ < 100) {
    const id = pickWeightedCard(random, layer);
    if (!ids.includes(id)) ids.push(id);
  }
  for (const id of CARD_IDS) {
    if (ids.length >= CARD_REWARD_CHOICES) break;
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

/* ================= ELEMENTS =================
   Every enemy has one weakness (takes 1.5x) and one resistance (0.5x).
   Elemental cards (fire burn / ice freeze / lightning chain / poison)
   and physical hits (basic attack, execute, sweep, snipe) all check it,
   so building a deck around the elements on the map matters. The card
   prints its base value; the 1.5x/0.5x modifier is stated in its desc
   and shown as a weakness floater when it applies. */
const ELEMENTS = ['physical', 'fire', 'ice', 'lightning', 'poison'];
const ELEMENT_WEAK_MULT = 1.5;
const ELEMENT_RESIST_MULT = 0.5;
const ELEMENT_PROFILES = {
  // plant / wood / insect: burns well, shrugs off poison
  sproutling: ['fire', 'poison'], barkbeetle: ['fire', 'poison'],
  mossgolem: ['fire', 'poison'], rootserpent: ['fire', 'poison'],
  bloodvine: ['fire', 'poison'], thornrat: ['fire', 'poison'],
  thornqueen: ['fire', 'poison'], ancienttreant: ['fire', 'poison'],
  elderroot: ['fire', 'poison'], rootknight: ['fire', 'poison'],
  mushroom: ['fire', 'poison'], gloomshroom: ['fire', 'poison'],
  moth: ['fire', 'poison'], lanternmoth: ['fire', 'poison'],
  plaguemoth: ['fire', 'poison'], goldbeetle: ['fire', 'physical'],
  // water: conducts lightning, douses fire
  toad: ['lightning', 'fire'], mudfrog: ['lightning', 'fire'],
  pondspirit: ['lightning', 'fire'], rainspirit: ['lightning', 'fire'],
  swampking: ['lightning', 'fire'], bogwitch: ['lightning', 'fire'],
  cindertoad: ['ice', 'fire'],
  // fire / ember: melts to ice, resists fire
  emberimp: ['ice', 'fire'], ashwolf: ['ice', 'fire'],
  // ice: melts to fire, resists ice
  frostmoth: ['fire', 'ice'],
  // ghost / spirit / shadow: physical passes through, fire bites
  bellwraith: ['fire', 'physical'], soulharvester: ['fire', 'physical'],
  shadowimp: ['fire', 'physical'], mistdeer: ['fire', 'physical'],
  voidfox: ['lightning', 'physical'], inkserpent: ['lightning', 'physical'],
  // stone / metal / shell: lightning cracks it, physical glances off
  turtle: ['lightning', 'physical'], stonecrab: ['lightning', 'physical'],
  obsidianturtle: ['lightning', 'physical'], ironboar: ['lightning', 'physical'],
  sentinel: ['lightning', 'physical'], crystalstag: ['fire', 'ice'],
  // undead / bone: fire purges, poison does nothing
  bonebell: ['fire', 'poison'], graveowl: ['fire', 'poison'],
  // beasts: poison works, ice slows less
  goblin: ['poison', 'ice'], wolf: ['poison', 'ice'], fox: ['poison', 'ice'],
  dewfox: ['physical', 'fire'], moonrabbit: ['physical', 'ice'],
  nightpanther: ['poison', 'ice'], windsparrow: ['physical', 'poison'],
  stormhawk: ['ice', 'lightning'], sporebat: ['fire', 'poison'],
  boss: ['fire', 'poison']
};
function enemyElements(kind) {
  const p = ELEMENT_PROFILES[kind];
  if (p) return { weak: p[0], resist: p[1] };
  // Deterministic fallback so every species has a profile.
  let h = 0;
  for (const ch of String(kind)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = ['fire', 'ice', 'lightning', 'poison'];
  return { weak: pool[h % 4], resist: pool[(h >> 3) % 4] === pool[h % 4] ? 'physical' : pool[(h >> 3) % 4] };
}
function elementMult(kind, element) {
  if (!element) return 1;
  const p = enemyElements(kind);
  if (p.weak === element) return ELEMENT_WEAK_MULT;
  if (p.resist === element) return ELEMENT_RESIST_MULT;
  return 1;
}

const RELIC_DEFS = [

  { id: 'lantern', icon: '🏮' },

  { id: 'heartwood', icon: '🪵' },

  { id: 'feather', icon: '🪶' },   // +8%p hero crit chance (game.js)

  { id: 'souljar', icon: '🫙' },   // heal cards restore +50% (game.js)

  { id: 'windbell', icon: '🎐' },  // first ki draw each battle is free

  { id: 'dagger', icon: '🌙' },

  { id: 'ember', icon: '🕯️' },

  { id: 'moss', icon: '🍀' }

];


const ENEMY_ARCHETYPES = {
  goblin: { kind: 'goblin', role: 'normal', behavior: 'basic', sprite: 'mob_goblin', tint: 0, motion: 'charge', hp: 58, atk: 8, aspd: 0.52, def: 1, size: 1.0, reward: 3, minStage: 0, maxStage: 3, weight: 10 },
  moth: { kind: 'moth', role: 'normal', behavior: 'ranged', sprite: 'mob_moth', tint: 0, motion: 'hover', hp: 52, atk: 10, aspd: 0.68, def: 0, size: 0.95, reward: 3, minStage: 0, maxStage: 4, weight: 10 },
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
  lanternmoth: { kind: 'lanternmoth', role: 'normal', behavior: 'ranged', sprite: 'mob_lanternmoth', tint: 0, motion: 'hover', hp: 59, atk: 9, aspd: 0.55, def: 0, size: 1.01, reward: 4, minStage: 0, maxStage: 4, weight: 10 },
  mudfrog: { kind: 'mudfrog', role: 'normal', behavior: 'venom', sprite: 'mob_mudfrog', tint: 0, motion: 'hop', hp: 84, atk: 12, aspd: 0.51, def: 2, size: 0.99, reward: 5, minStage: 1, maxStage: 4, weight: 10 },
  thornrat: { kind: 'thornrat', role: 'normal', behavior: 'swift', sprite: 'mob_thornrat', tint: 0, motion: 'stalk', hp: 78, atk: 9, aspd: 0.64, def: 1, size: 0.97, reward: 5, minStage: 1, maxStage: 4, weight: 10 },
  mossgolem: { kind: 'mossgolem', role: 'tank', behavior: 'regen', sprite: 'mob_mossgolem', tint: 0, motion: 'stomp', hp: 149, atk: 14, aspd: 0.44, def: 4, size: 1.17, reward: 8, minStage: 1, maxStage: 5, weight: 6 },
  rainspirit: { kind: 'rainspirit', role: 'normal', behavior: 'siphon', sprite: 'mob_rainspirit', tint: 0, motion: 'hover', hp: 66, atk: 13, aspd: 0.56, def: 2, size: 1.06, reward: 5, minStage: 1, maxStage: 5, weight: 10 },
  rootserpent: { kind: 'rootserpent', role: 'normal', behavior: 'venom', sprite: 'mob_rootserpent', tint: 0, motion: 'slither', hp: 91, atk: 11, aspd: 0.52, def: 1, size: 1.04, reward: 6, minStage: 2, maxStage: 5, weight: 10 },
  stonecrab: { kind: 'stonecrab', role: 'tank', behavior: 'shield', sprite: 'mob_stonecrab', tint: 0, motion: 'stomp', hp: 171, atk: 16, aspd: 0.49, def: 4, size: 1.24, reward: 9, minStage: 2, maxStage: 6, weight: 6 },
  mistdeer: { kind: 'mistdeer', role: 'normal', behavior: 'evasive', sprite: 'mob_mistdeer', tint: 0, motion: 'stomp', hp: 79, atk: 10, aspd: 0.61, def: 2, size: 1.0, reward: 6, minStage: 2, maxStage: 6, weight: 10 },
  sporebat: { kind: 'sporebat', role: 'normal', behavior: 'ranged', sprite: 'mob_sporebat', tint: 0, motion: 'hover', hp: 73, atk: 12, aspd: 0.57, def: 1, size: 0.98, reward: 6, minStage: 2, maxStage: 6, weight: 10 },
  emberimp: { kind: 'emberimp', role: 'normal', behavior: 'burst', sprite: 'mob_emberimp', tint: 0, motion: 'charge', hp: 98, atk: 14, aspd: 0.53, def: 0, size: 0.96, reward: 7, minStage: 3, maxStage: 6, weight: 10 },
  bogwitch: { kind: 'bogwitch', role: 'elite', behavior: 'curse', sprite: 'mob_bogwitch', tint: 0, motion: 'float', hp: 291, atk: 23, aspd: 0.7, def: 5, size: 1.26, reward: 17, minStage: 3, maxStage: 7, weight: 3 },
  ironboar: { kind: 'ironboar', role: 'tank', behavior: 'heavy', sprite: 'mob_ironboar', tint: 0, motion: 'stomp', hp: 181, atk: 17, aspd: 0.46, def: 5, size: 1.27, reward: 10, minStage: 3, maxStage: 7, weight: 6 },
  graveowl: { kind: 'graveowl', role: 'normal', behavior: 'ranged', sprite: 'mob_graveowl', tint: 0, motion: 'hover', hp: 80, atk: 10, aspd: 0.58, def: 0, size: 1.03, reward: 7, minStage: 3, maxStage: 7, weight: 10 },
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
  frostmoth: { kind: 'frostmoth', role: 'normal', behavior: 'ranged', sprite: 'mob_frostmoth', tint: 0, motion: 'hover', hp: 107, atk: 15, aspd: 0.65, def: 1, size: 0.94, reward: 10, minStage: 6, maxStage: 8, weight: 10 },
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
  stormhawk: { kind: 'stormhawk', role: 'normal', behavior: 'ranged', sprite: 'mob_stormhawk', tint: 0, motion: 'hover', hp: 88, atk: 12, aspd: 0.51, def: 1, size: 0.96, reward: 8, minStage: 4, maxStage: 8, weight: 10 },
  bonebell: { kind: 'bonebell', role: 'elite', behavior: 'thorns', sprite: 'mob_bonebell', tint: 0, motion: 'float', hp: 349, atk: 28, aspd: 0.68, def: 3, size: 1.26, reward: 19, minStage: 5, maxStage: 8, weight: 3 },
  elderroot: { kind: 'elderroot', role: 'elite', behavior: 'enrage', sprite: 'mob_elderroot', tint: 0, motion: 'stomp', hp: 423, atk: 30, aspd: 0.64, def: 5, size: 1.37, reward: 22, minStage: 8, maxStage: 8, weight: 3 }
};

const ENEMY_IDS = Object.keys(ENEMY_ARCHETYPES);


// Legacy 9-name biome table; the run itself is a branching node map
// (see generateRunMap below), not this linear list.
const ENCOUNTERS = [
  { type: 'normal', stones: 32, count: 12, enemies: ['goblin'] },
  { type: 'normal', stones: 36, count: 13, enemies: ['moth', 'goblin'] },
  { type: 'event', stones: 40, count: 13, enemies: ['toad'] },
  { type: 'elite', stones: 62, count: 16, enemies: ['sentinel'] },
  { type: 'normal', stones: 44, count: 14, enemies: ['wolf', 'moth'] },
  { type: 'event', stones: 48, count: 14, enemies: ['mushroom', 'wolf'] },
  { type: 'elite', stones: 72, count: 17, enemies: ['fox'] },
  { type: 'normal', stones: 55, count: 15, enemies: ['turtle', 'goblin'] },
  { type: 'boss', stones: 100, count: 16, enemies: ['boss'] }
];

// Enemy pack combinations. A battle queue repeats a 5-slot pack pattern
// with rising intensity, so the threat is the combination (shield wall in
// front of curse/siphon, regen behind thorns, venom stacking while swift
// mobs crit) rather than a single stat block. Slots name a behavior or a
// role; the concrete species is drawn from the stage-eligible roster.
const COMBO_DEFS = {
  swarm:       { slots: ['swift', 'ranged', 'normal', 'swift', 'burst'] },
  shieldwall:  { slots: ['shield', 'tank', 'ranged', 'curse', 'siphon'] },
  venom:       { slots: ['venom', 'ranged', 'venom', 'swift', 'drain'] },
  curse:       { slots: ['tank', 'curse', 'ranged', 'evasive', 'siphon'] },
  regenThorns: { slots: ['regen', 'ranged', 'tank', 'thorns', 'normal'] },
  burst:       { slots: ['evasive', 'burst', 'ranged', 'swift', 'enrage'] },
  drain:       { slots: ['drain', 'ranged', 'tank', 'siphon', 'curse'] },
  heavy:       { slots: ['heavy', 'tank', 'ranged', 'heavy', 'shield'] }
};
const COMBO_IDS = Object.keys(COMBO_DEFS);

function eligibleArchetypes(tier) {
  return ENEMY_IDS.map(id => ENEMY_ARCHETYPES[id])
    .filter(a => a.role !== 'boss' && tier >= a.minStage && tier <= a.maxStage);
}
function drawArchetype(pool, slot, random) {
  let source = pool.filter(a => a.behavior === slot || a.role === slot);
  // Plain slots must stay plain: ranged/debuff species are normal-role too,
  // so without this filter they leak into early simple waves.
  if (['normal','swift','basic','tank'].includes(slot))
    source = source.filter(a => !['ranged','venom','curse','siphon','drain','thorns'].includes(a.behavior));
  if (!source.length) source = pool.filter(a => (a.role === 'normal' || a.role === 'tank') &&
    !['ranged','venom','curse','siphon','drain','thorns'].includes(a.behavior));
  if (!source.length) source = pool;
  if (!source.length) return 'goblin';
  let total = source.reduce((sum, a) => sum + a.weight, 0);
  let roll = random() * total;
  for (const a of source) { roll -= a.weight; if (roll <= 0) return a.kind; }
  return source[source.length - 1].kind;
}

// Full mob queue for one map node: mobCount enemies in combo packs.
// Elite nodes lead with an elite (and field a second one late in higher
// tiers); boss nodes field the boss first with adds trickling in behind.
// Combo complexity escalates with tier: early waves are plain melee,
// then ranged + venom join, then curse/siphon debuffs, then drain/thorns
// and double-debuff slots. The map combo is the late-game form.
function slotForTier(slot, tier, slotIdx) {
  if (tier <= 0 && ['ranged','venom','curse','siphon','drain','thorns'].includes(slot))
    return slotIdx % 2 ? 'swift' : 'normal';
  if (tier === 1 && ['curse','siphon','drain','thorns'].includes(slot)) return 'normal';
  if (tier === 2 && ['drain','thorns'].includes(slot)) return 'venom';
  if (tier >= 6 && slot === 'normal') return slotIdx % 2 ? 'curse' : 'venom';
  return slot;
}
function buildEncounterQueue(enc, tier, random = Math.random) {
  const total = Math.max(1, enc.mobCount || enc.count || 12);
  const pool = eligibleArchetypes(tier);
  const combo = COMBO_DEFS[enc.combo] || COMBO_DEFS.swarm;
  const queue = [];
  if (enc.type === 'boss') queue.push('boss');
  else if (enc.type === 'elite') queue.push(drawArchetype(pool, 'elite', random));
  let slotIdx = 0;
  while (queue.length < total) {
    // A second elite closes elite nodes from tier 3 up.
    if (enc.type === 'elite' && tier >= 3 && queue.length === total - 1) {
      queue.push(drawArchetype(pool, 'elite', random));
      break;
    }
    const rawSlot = combo.slots[slotIdx % combo.slots.length];
    queue.push(drawArchetype(pool, slotForTier(rawSlot, tier, slotIdx++), random));
  }
  return queue.slice(0, total);
}

// Split a node queue into timed waves (one combo pack per wave).
function buildEncounterWaves(enc, tier, random = Math.random) {
  const queue = buildEncounterQueue(enc, tier, random);
  const size = BALANCE.waveSize + (tier >= 5 ? 1 : 0);
  const waves = [];
  for (let i = 0; i < queue.length; i += size) waves.push(queue.slice(i, i + size));
  return waves;
}
// Seconds until the next wave marches in, regardless of clear speed.
// Later layers and later waves arrive faster.
function waveIntervalFor(layer, waveIndex) {
  return Math.max(BALANCE.waveIntervalMinSec,
    BALANCE.waveIntervalSec - layer * 0.15 - waveIndex * 0.3);
}
// Back-compat helper (older callers/tests): first wave of the queue.
function pickEncounterEnemies(enc, stageIndex) {
  return buildEncounterQueue(enc, stageIndex).slice(0, BALANCE.waveSize);
}


function applyStoryChoice(stageIdx, choiceIdx) {

  const s = state;

  const ev = T().story[stageIdx];

  const ch = ev.choices[choiceIdx];

  // Every story choice is a different kind of reward (stones vs relic vs
  // heal) so the pick is a real decision. No choice grants permanent
  // stats: permanent growth comes from cards only.
  if (stageIdx === 2) {

    if (choiceIdx === 0) { s.stones += 35; return ch.r(); }

    const pool = RELIC_DEFS.filter(r => !hasRelic(r.id));
    if (!pool.length) { s.stones += 40; return ch.r('💎40'); }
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


/* ================= MODES & BRANCHING NODE MAP ================= */
// Racine structure: a run is a path chosen node by node on a branching
// map, not a fixed ladder. Scenario = 3 phases x 10 layers = 30 nodes;
// every phase fields 100+ mobs along any path (12-20 per node). Abyss =
// 20 layers with an ally penalty that changes every 2 layers. Endless
// generates map chunks forever, boss every 10 layers. Node types:
// normal / elite (relic) / event (extra stones, curse combos) /
// rest (fewer mobs, heal after) / shop (fewer mobs, extra stones) / boss.
const MODES = {
  scenario: { stages: 30, phaseLayers: 10 },
  endless: { stages: Infinity, enemyGrowth: 0.035, bossEvery: 10 },
  abyss: { stages: 20, enemyBuffPerStage: 0.04 }
};

const ABYSS_RULES = [
  { id: 'kiSlow',     kiRegenMult: 0.85 },
  { id: 'tempWeak',   tempMult: 0.7 },
  { id: 'growthWeak', growthMult: 0.7 },
  { id: 'hpCap',      startHpCapMult: 0.85 },
  { id: 'drawPricey', kiDrawMult: 2 },
  { id: 'enrageFast', enrageStartSec: 25 },
  { id: 'handSmall',  handSize: 5 },
  { id: 'shieldWeak', shieldMult: 0.5 },
  { id: 'atkWeak',    heroAtkMult: 0.85 },
  { id: 'abyssCore',  kiRegenMult: 0.75, growthMult: 0.75 }
];
function abyssRule(stageIndex) {
  return ABYSS_RULES[Math.min(Math.floor(stageIndex / 2), ABYSS_RULES.length - 1)];
}
function abyssEnemyMult(stageIndex) {
  return Math.pow(1 + MODES.abyss.enemyBuffPerStage, stageIndex + 1);
}
function endlessEnemyMult(stageIndex) {
  return Math.pow(1 + MODES.endless.enemyGrowth, stageIndex);
}
// Roster/background tier 0-8 for a map layer.
function tierForLayer(mode, layer) {
  if (mode === 'scenario') return Math.min(8, Math.floor(layer / MODES.scenario.stages * 9));
  if (mode === 'abyss') return Math.min(8, Math.floor(layer / MODES.abyss.stages * 9));
  return Math.min(8, Math.floor(layer / 4));
}
function phaseForLayer(mode, layer) {
  return mode === 'scenario' ? Math.floor(layer / MODES.scenario.phaseLayers) + 1 : 1;
}

function nodeMobCount(type, layer, random) {
  const grow = Math.floor(layer / 5);
  if (type === 'boss') return 22 + grow;
  if (type === 'elite') return 24 + grow + Math.floor(random() * 4);
  if (type === 'rest') return 13 + grow;
  if (type === 'shop') return 15 + grow;
  if (type === 'event') return 20 + grow + Math.floor(random() * 4);
  return 18 + grow + Math.floor(random() * 5);
}
function nodeStones(type, layer) {
  const base = { normal: 26, elite: 48, event: 44, rest: 14, shop: 40, boss: 90 }[type] || 26;
  return base + layer * 2;
}
function pickNodeType(mode, layer, random) {
  const inPhase = layer % 10;
  if (mode === 'scenario' && inPhase === 9) return 'boss';
  if (mode === 'abyss' && (layer === 9 || layer === 19)) return 'boss';
  if (mode === 'endless' && layer > 0 && (layer + 1) % MODES.endless.bossEvery === 0) return 'boss';
  if (layer === 0) return 'normal';
  if (inPhase === 8) return ['rest', 'shop', 'elite'][Math.floor(random() * 3)];
  const roll = random();
  if (roll < 0.16) return 'elite';
  if (roll < 0.28) return 'event';
  if (roll < 0.38) return 'rest';
  if (roll < 0.46) return 'shop';
  return 'normal';
}

// Generate map layers [fromLayer, fromLayer+count). Each layer has up to
// 3 lanes; edges go to the same or an adjacent lane of the next layer and
// every node is guaranteed an incoming edge. Boss layers are single-lane
// so every path converges on the phase boss.
function generateMapLayers(mode, fromLayer, count, random = Math.random) {
  const layers = [];
  for (let li = 0; li < count; li++) {
    const layer = fromLayer + li;
    const type0 = pickNodeType(mode, layer, random);
    const lanes = (layer === 0 || type0 === 'boss') ? [1] : [0, 1, 2];
    const nodes = lanes.map(lane => {
      const type = lane === 1 ? type0 : pickNodeType(mode, layer, random);
      return {
        id: `n${layer}-${lane}`, layer, lane, type,
        combo: COMBO_IDS[Math.floor(random() * COMBO_IDS.length)],
        mobCount: nodeMobCount(type, layer, random),
        stones: nodeStones(type, layer),
        next: []
      };
    });
    layers.push(nodes);
  }
  for (let li = 0; li < layers.length - 1; li++) {
    for (const node of layers[li]) {
      node.next = layers[li + 1]
        .filter(n => Math.abs(n.lane - node.lane) <= 1)
        .map(n => n.id);
    }
    // Guarantee reachability of every next-layer node.
    for (const nextNode of layers[li + 1]) {
      if (!layers[li].some(n => n.next.includes(nextNode.id))) {
        const nearest = layers[li].reduce((a, b) =>
          Math.abs(b.lane - nextNode.lane) < Math.abs(a.lane - nextNode.lane) ? b : a);
        nearest.next.push(nextNode.id);
      }
    }
  }
  return layers;
}
function generateRunMap(mode, random = Math.random) {
  const count = mode === 'endless' ? 30 : MODES[mode].stages;
  return { layers: generateMapLayers(mode, 0, count, random) };
}
function mapNodeById(map, id) {
  if (!map) return null;
  for (const layer of map.layers) {
    const found = layer.find(n => n.id === id);
    if (found) return found;
  }
  return null;
}
// Encounter object for a map node (what startBattle consumes).
function encounterFromNode(node) {
  if (!node) return { type: 'normal', stones: 26, mobCount: 12, count: 12, combo: 'swarm', enemies: ['goblin'] };
  return { type: node.type, stones: node.stones, mobCount: node.mobCount,
           count: node.mobCount, combo: node.combo, nodeId: node.id,
           layer: node.layer, enemies: ['goblin'] };
}
function getEncounter(mode, stageIndex) {
  // Fallback when no map node is selected (tests / legacy callers).
  const type = pickNodeType(mode, stageIndex, () => 0.99);
  return encounterFromNode({ id: null, layer: stageIndex, lane: 1, type,
    combo: 'swarm', mobCount: nodeMobCount(type, stageIndex, () => 0.5),
    stones: nodeStones(type, stageIndex), next: [] });
}

// Which pre-made boss illustration (and hue cycle past 50) a boss uses.
function bossArtFor(mode, stageIndex) {
  if (mode === 'endless') {
    const bossNo = Math.floor(stageIndex / MODES.endless.bossEvery);
    return { key: 'boss' + String((bossNo % BOSS_ART_COUNT) + 1).padStart(2, '0'),
             hue: (Math.floor(bossNo / BOSS_ART_COUNT) * 47) % 360, no: bossNo + 1 };
  }
  if (mode === 'abyss') {
    const no = stageIndex >= 19 ? 50 : 41;
    return { key: 'boss' + String(no).padStart(2, '0'), hue: 0, no };
  }
  // Scenario phase bosses: dedicated art for phases 1-2, original final boss.
  if (stageIndex === 9) return { key: 'boss10', hue: 0, no: 10 };
  if (stageIndex === 19) return { key: 'boss25', hue: 0, no: 25 };
  return null;
}

// Per-layer dedicated background illustration (9 paintings, no hue
// derivatives): scenario/abyss walk them by tier, endless cycles.
function stageBg(mode, stageIndex) {
  const tier = tierForLayer(mode, stageIndex);
  const biome = mode === 'abyss' ? 8 - tier : tier;
  return { biome, hue: 0, tint: null };
}
