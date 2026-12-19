'use strict';
// Card definitions, rarities, relics, enemy roster, encounters & asset manifest

const ART_PATHS = {
  bg0: './assets/bg_mint.webp',
  bg1: './assets/bg_sunset.webp',
  bg2: './assets/bg_dusk.webp',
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

  aegis: `<svg viewBox="0 0 24 24" fill="none" stroke="#f5cc53" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/></svg>`

};


/* ================= CARD & RELIC MECHANICS ================= */

const CARD_DEFS = {
  // Four core stats only: atk / def / maxHp / aspd. Crit and lifesteal are
  // card effects (forceCrit, drainRatio), not growing stats.
  blade: { id: 'blade', rarity: 'common', cost: 2, color: '#dc4c59', tiers: { 1: { stat: { atk: 3 }, dmgMult: 1.0, hits: 1 }, 2: { stat: { atk: 8 }, dmgMult: 1.7, hits: 1, pierce: true }, 3: { stat: { atk: 18 }, dmgMult: 1.5, hits: 2, burn: 4, pierce: true } } },
  gale:  { id: 'gale',  rarity: 'rare', cost: 2, color: '#57c268', tiers: { 1: { stat: { aspd: 0.20 }, dmgMult: 0.8, hits: 1 }, 2: { stat: { aspd: 0.28 }, dmgMult: 1.15, hits: 1, gainKi: 1 }, 3: { stat: { aspd: 0.55 }, dmgMult: 1.1, hits: 2, gainKi: 2 } } },
  iron:  { id: 'iron',  rarity: 'common', cost: 2, color: '#708ca8', tiers: { 1: { stat: { def: 2 }, shield: 8 }, 2: { stat: { def: 5 }, shield: 18 }, 3: { stat: { def: 12 }, shield: 40, thorns: 12 } } },
  vital: { id: 'vital', rarity: 'rare', cost: 2, color: '#eb637c', tiers: { 1: { stat: { maxHp: 10 }, heal: 14 }, 2: { stat: { maxHp: 24 }, heal: 32 }, 3: { stat: { maxHp: 55 }, heal: 65, shield: 20 } } },
  keen:  { id: 'keen',  rarity: 'epic', cost: 2, color: '#f09b38', tiers: { 1: { stat: { atk: 4 }, dmgMult: 0.85, hits: 1 }, 2: { stat: { atk: 9 }, dmgMult: 1.4, hits: 1, forceCrit: true }, 3: { stat: { atk: 14 }, dmgMult: 2.1, hits: 1, forceCrit: true, critDmgBonus: 0.4 } } },
  drain: { id: 'drain', rarity: 'legendary', cost: 3, color: '#a864bd', tiers: { 1: { stat: { maxHp: 10 }, dmgMult: 1.1, hits: 1, drainRatio: 0.35 }, 2: { stat: { maxHp: 24 }, dmgMult: 1.8, hits: 1, drainRatio: 0.5, heal: 10 }, 3: { stat: { maxHp: 50 }, dmgMult: 2.6, hits: 1, drainRatio: 0.65, heal: 25 } } },
  flame: { id: 'flame', rarity: 'legendary', cost: 3, color: '#e86b38', tiers: { 1: { stat: { atk: 2 }, dmgMult: 0.8, aoe: true, burn: 4 }, 2: { stat: { atk: 5 }, dmgMult: 1.45, aoe: true, burn: 10 }, 3: { stat: { atk: 12 }, dmgMult: 2.2, aoe: true, burn: 22, gainKi: 1 } } },
  aegis: { id: 'aegis', rarity: 'epic', cost: 3, color: '#ebd45c', tiers: { 1: { stat: { def: 2, maxHp: 6 }, shield: 16 }, 2: { stat: { def: 5, maxHp: 15 }, shield: 36 }, 3: { stat: { def: 12, maxHp: 40 }, shield: 75, shockwave: 30 } } }
};

const CARD_IDS = Object.keys(CARD_DEFS);

// Deckbuilding start: pick 1 of 3 lean 6-card starter decks, hand of 3.
// The deck grows one card at a time through battle rewards and the shop.
const HAND_SIZE = 3;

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
  enemyHpScale: 0.27,
  enemyAtkScale: 0.105,
  bossAtkScale: 0.085,
  bossHpScale: 0.10,
  enrageStartSec: 9,
  enragePerSec: 0.04,
  enrageCap: 0.7,
  growthFullCards: 3,
  growthLateMult: 0.35
};
const STARTER_DECKS = [
  { id: 'balanced', recipe: [
    { defId: 'blade', tier: 1, count: 2 },
    { defId: 'iron', tier: 1, count: 2 },
    { defId: 'gale', tier: 1, count: 1 },
    { defId: 'vital', tier: 1, count: 1 }
  ] },
  { id: 'offense', recipe: [
    { defId: 'blade', tier: 1, count: 2 },
    { defId: 'gale', tier: 1, count: 2 },
    { defId: 'keen', tier: 1, count: 1 },
    { defId: 'vital', tier: 1, count: 1 }
  ] },
  { id: 'guardian', recipe: [
    { defId: 'blade', tier: 1, count: 2 },
    { defId: 'iron', tier: 1, count: 2 },
    { defId: 'vital', tier: 1, count: 1 },
    { defId: 'aegis', tier: 1, count: 1 }
  ] }
];


const RELIC_DEFS = [

  { id: 'lantern', icon: '🏮' },

  { id: 'heartwood', icon: '🪵' },

  { id: 'feather', icon: '🪶', onAcquire: s => { s.stats.atk += 6; s.grown.atk += 6; } },

  { id: 'souljar', icon: '🫙' },

  { id: 'windbell', icon: '🎐', onAcquire: s => { s.stats.aspd = +(s.stats.aspd + 0.18).toFixed(2); s.grown.aspd = +(s.grown.aspd + 0.18).toFixed(2); } },

  { id: 'dagger', icon: '🌙', onAcquire: s => { s.stats.maxHp += 20; s.grown.maxHp += 20; s.hp = Math.min(s.stats.maxHp, s.hp + 20); } },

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


function pickMergeHelperCard(maxTier = 1) {

  for (let t = maxTier; t >= 1; t--) {

    const pairs = CARD_IDS.filter(id => countCards(id, t) >= 2).map(id => ({ defId: id, tier: t }));

    if (pairs.length) return pairs[Math.floor(Math.random() * pairs.length)];

  }

  return { defId: CARD_IDS[Math.floor(Math.random() * CARD_IDS.length)], tier: 1 };

}


function applyStoryChoice(stageIdx, choiceIdx) {

  const s = state;

  const ev = T().story[stageIdx];

  const ch = ev.choices[choiceIdx];

  if (stageIdx === 2) {

    if (choiceIdx === 0) { s.stones += 35; return ch.r(); }

    if (choiceIdx === 1) { const p = pickMergeHelperCard(1); s.deck.push(makeCard(p.defId, p.tier)); return ch.r(T().cards[p.defId].name); }

    s.stats.maxHp += 12; s.grown.maxHp += 12; s.hp = Math.min(s.stats.maxHp, s.hp + Math.round(s.stats.maxHp * 0.3) + 12); return ch.r();

  }

  if (stageIdx === 5) {

    if (choiceIdx === 0) { s.hp = Math.max(1, s.hp - 18); s.stats.atk += 10; s.grown.atk += 10; return ch.r(); }

    if (choiceIdx === 1) { s.stats.def += 3; s.grown.def += 3; s.stats.maxHp += 20; s.grown.maxHp += 20; s.hp = Math.min(s.stats.maxHp, s.hp + 20); return ch.r(); }

    s.stones -= 20;

    const avail = RELIC_DEFS.filter(r => !hasRelic(r.id));

    const r = avail[Math.floor(Math.random() * avail.length)];

    s.relics.push(r); if (r.onAcquire) r.onAcquire(s);

    return ch.r(T().relics[r.id].name);

  }

  if (stageIdx === 8) {

    if (choiceIdx === 0) { s.stats.atk += 10; s.grown.atk += 10; s.stats.aspd = +(s.stats.aspd + 0.16).toFixed(2); s.grown.aspd = +(s.grown.aspd + 0.16).toFixed(2); return ch.r(); }

    if (choiceIdx === 1) { s.hp = s.stats.maxHp; s.stats.def += 6; s.grown.def += 6; s.stats.maxHp += 30; s.grown.maxHp += 30; return ch.r(); }

    s.stats.atk += 12; s.grown.atk += 12;

    const p = pickMergeHelperCard(2); s.deck.push(makeCard(p.defId, p.tier));

    return ch.r(T().cards[p.defId].name, starsText(p.tier));

  }

  return '';

}


