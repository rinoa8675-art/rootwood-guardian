'use strict';
// Headless auto-play balance simulation. Approximates game.js combat:
// hero auto-attack, ki regen, greedy card play, enemy attacks, rewards,
// auto-merge. Usage: node tools/balance-sim.js [runsPerDeck]
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8');
const ctx = { console, Math };
vm.createContext(ctx);
vm.runInContext(src + ';this.__x={CARD_DEFS,CARD_IDS,HAND_SIZE,STARTER_DECKS,ENCOUNTERS,ENEMY_ARCHETYPES,pickEncounterEnemies,BALANCE};', ctx);
const { CARD_DEFS, CARD_IDS, HAND_SIZE, STARTER_DECKS, ENCOUNTERS, ENEMY_ARCHETYPES, pickEncounterEnemies } = ctx.__x;
// Balance constants come from data.js (same values the game ships).
// Env vars override them for tuning experiments, e.g. KI_REGEN=0.6 node tools/balance-sim.js 1000
const B = { ...ctx.__x.BALANCE };
for (const [env, key] of [['KI_REGEN','kiRegen'],['START_KI','startKi'],['HP_SCALE','enemyHpScale'],['ATK_SCALE','enemyAtkScale'],['BOSS_ATK_SCALE','bossAtkScale'],['BOSS_HP_SCALE','bossHpScale'],['ENRAGE_START','enrageStartSec'],['ENRAGE_PER_SEC','enragePerSec'],['ENRAGE_CAP','enrageCap'],['GROWTH_FULL','growthFullCards'],['GROWTH_LATE','growthLateMult']])
  if (process.env[env] !== undefined) B[key] = parseFloat(process.env[env]);
console.log('BALANCE', JSON.stringify(B));

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let uid = 1;
const makeCard = (defId, tier = 1) => ({ uid: uid++, defId, tier });

function autoMerge(deck) {
  let merged = true;
  while (merged) {
    merged = false;
    for (const id of CARD_IDS) for (let t = 1; t < 3; t++) {
      const idx = deck.map((c, i) => c.defId === id && c.tier === t ? i : -1).filter(i => i >= 0);
      if (idx.length >= 3) {
        idx.slice(0, 3).sort((a, b) => b - a).forEach(i => deck.splice(i, 1));
        deck.push(makeCard(id, t + 1)); merged = true;
      }
    }
  }
}

function rewardCard(deck) {
  // 4 distinct candidates by rarity weight; player picks merge fodder first,
  // else the card matching their most-owned type, else first candidate.
  const weights = { common: 50, rare: 30, epic: 15, legendary: 5 };
  const pool = [...CARD_IDS], cand = [];
  while (cand.length < 4 && pool.length) {
    let total = pool.reduce((s, id) => s + weights[CARD_DEFS[id].rarity], 0), r = Math.random() * total, pick = pool[0];
    for (const id of pool) { r -= weights[CARD_DEFS[id].rarity]; if (r <= 0) { pick = id; break; } }
    cand.push(pick); pool.splice(pool.indexOf(pick), 1);
  }
  const owned = id => deck.filter(c => c.defId === id && c.tier === 1).length;
  cand.sort((a, b) => owned(b) - owned(a));
  return makeCard(cand[0], 1);
}

function battle(st, stage) {
  const enc = ENCOUNTERS[stage];
  const hpScale = 1 + stage * B.enemyHpScale, atkScale = 1 + stage * B.enemyAtkScale;
  const enemies = pickEncounterEnemies(enc, stage).map(kind => {
    const a = ENEMY_ARCHETYPES[kind];
    const maxHp = Math.round(a.hp * (a.kind === 'boss' ? 1 + stage * B.bossHpScale : hpScale));
    return { ...a, maxHp, hp: maxHp, atk: Math.round(a.atk * (a.kind === 'boss' ? 1 + stage * B.bossAtkScale : atkScale)),
      shieldHp: a.behavior === 'shield' ? Math.round(maxHp * 0.22) : 0,
      atkTimer: Math.random() * 0.35, burn: 0, attackCount: 0, dead: false, march: 1.2 };
  });
  let draw = shuffle([...st.deck]), hand = [], discard = [];
  const drawCards = n => { for (let i = 0; i < n; i++) {
    if (hand.length >= HAND_SIZE) break;
    if (!draw.length) { if (!discard.length) break; draw = shuffle(discard); discard = []; }
    hand.push(draw.pop()); } };
  drawCards(HAND_SIZE);
  st.ki = B.startKi; st.shield = 0;
  let t = 0, heroTimer = 0, dmgTaken = 0, dmgDealt = 0, cardsPlayed = 0;
  const grown0 = { ...st.stats };
  const alive = () => enemies.filter(e => !e.dead);
  const hitEnemy = (e, amount, drain = 0) => {
    if (e.dead) return;
    if (e.shieldHp > 0) { const ab = Math.min(e.shieldHp, amount); e.shieldHp -= ab; amount -= ab; }
    e.hp -= amount; dmgDealt += amount;
    if (drain > 0) st.hp = Math.min(st.stats.maxHp, st.hp + Math.round(amount * drain));
    if (e.hp <= 0) e.dead = true;
  };
  const playCard = card => {
    const def = CARD_DEFS[card.defId], td = def.tiers[card.tier];
    st.ki -= def.cost;
    hand.splice(hand.indexOf(card), 1); discard.push(card);
    if (td.shield) st.shield += td.shield;
    if (td.heal) st.hp = Math.min(st.stats.maxHp, st.hp + td.heal);
    if (td.gainKi) st.ki = Math.min(B.maxKi, st.ki + td.gainKi);
    if (td.dmgMult && alive().length) for (let h = 0; h < (td.hits || 1); h++) {
      const targets = td.aoe ? alive() : [alive()[0]].filter(Boolean);
      targets.forEach(e => {
        const crit = td.forceCrit || Math.random() < 0.10;
        const raw = st.stats.atk * td.dmgMult * (crit ? 1.75 : 1);
        hitEnemy(e, Math.max(1, Math.round(raw - (td.pierce ? e.def * 0.35 : e.def))), td.drainRatio || 0);
        if (td.burn) e.burn += td.burn;
      });
    }
    if (td.shockwave) alive().forEach(e => hitEnemy(e, td.shockwave));
    cardsPlayed++;
    const mult = cardsPlayed > B.growthFullCards ? B.growthLateMult : 1;
    const so = {};
    for (const k of Object.keys(td.stat || {}))
      so[k] = k === 'aspd' ? +(td.stat[k] * mult).toFixed(2) : Math.max(mult < 1 ? 1 : 0, Math.round(td.stat[k] * mult));
    if (so.atk) st.stats.atk += so.atk;
    if (so.def) st.stats.def += so.def;
    if (so.aspd) st.stats.aspd = +(st.stats.aspd + so.aspd).toFixed(2);
    if (so.maxHp) { st.stats.maxHp += so.maxHp; st.hp = Math.min(st.stats.maxHp, st.hp + so.maxHp); }
    drawCards(1);
  };
  const dt = 0.1;
  while (alive().length && st.hp > 0 && t < 300) {
    t += dt;
    st.ki = Math.min(B.maxKi, st.ki + B.kiRegen * dt);
    // greedy: heal/shield when hurt, else strongest affordable attack, else any
    let guard = 0;
    while (guard++ < 6) {
      const afford = hand.filter(c => CARD_DEFS[c.defId].cost <= st.ki);
      if (!afford.length) break;
      const hurt = st.hp < st.stats.maxHp * 0.55;
      const pick = (hurt && afford.find(c => CARD_DEFS[c.defId].tiers[c.tier].heal || CARD_DEFS[c.defId].tiers[c.tier].shield))
        || afford.sort((a, b) => (CARD_DEFS[b.defId].tiers[b.tier].dmgMult || 0) - (CARD_DEFS[a.defId].tiers[a.tier].dmgMult || 0))[0];
      playCard(pick);
      if (!alive().length) break;
    }
    heroTimer += st.stats.aspd * dt;
    if (heroTimer >= 1 && alive().length) {
      heroTimer -= 1; st.heroAtkCount++;
      const target = alive()[0];
      const pierce = st.stats.atk >= 30 && st.heroAtkCount % 3 === 0;
      const crit = Math.random() < 0.10;
      hitEnemy(target, Math.max(1, Math.round(st.stats.atk * (pierce ? 1.4 : 1) * (crit ? 1.75 : 1) - (pierce ? 0 : target.def))));
    }
    for (const e of alive()) {
      if (e.march > 0) { e.march -= dt; continue; }
      if (e.burn > 0 && Math.random() < dt) hitEnemy(e, e.burn);
      e.atkTimer += e.aspd * dt;
      if (e.atkTimer >= 1) {
        e.atkTimer -= 1; e.attackCount++;
        const dodge = Math.min(35, Math.round(6 + Math.max(0, st.stats.aspd - 1) * 14));
        if (Math.random() * 100 < dodge) continue;
        let mult = 1;
        if (e.behavior === 'burst' && e.attackCount % 3 === 0) mult = 1.8;
        if (e.behavior === 'enrage' && e.hp <= e.maxHp * 0.35) mult *= 1.45;
        if (t > B.enrageStartSec) mult *= 1 + Math.min(B.enrageCap, (t - B.enrageStartSec) * B.enragePerSec);
        let rem = Math.max(Math.ceil(e.atk * mult * 0.4), Math.round(e.atk * mult - st.stats.def));
        const blocked = Math.min(st.shield, rem); st.shield -= blocked; rem -= blocked;
        if (st.stats.def >= 10 && blocked + Math.max(0, Math.round(e.atk * mult) - Math.max(1, Math.round(e.atk * mult - st.stats.def))) > 0)
          hitEnemy(e, Math.max(1, Math.round((blocked + st.stats.def) * 0.5)));
        st.hp -= rem; dmgTaken += rem;
      }
    }
  }
  return { win: alive().length === 0 && st.hp > 0, time: t, dmgTaken, dmgDealt, cardsPlayed,
    grownAtk: st.stats.atk - grown0.atk, grownDef: st.stats.def - grown0.def,
    grownHp: st.stats.maxHp - grown0.maxHp, grownAspd: +(st.stats.aspd - grown0.aspd).toFixed(2) };
}

function run(deckId) {
  const recipe = STARTER_DECKS.find(d => d.id === deckId).recipe;
  const st = { stats: { atk: 12, aspd: 0.72, def: 2, maxHp: 110 }, hp: 110, ki: 4, shield: 0,
    deck: recipe.flatMap(i => Array.from({ length: i.count }, () => makeCard(i.defId, i.tier))), heroAtkCount: 0 };
  const stages = [];
  for (let stage = 0; stage < ENCOUNTERS.length; stage++) {
    const r = battle(st, stage);
    stages.push({ stage, ...r, hpLeft: Math.max(0, Math.round(st.hp)), deckSize: st.deck.length });
    if (!r.win) break;
    st.hp = Math.min(st.stats.maxHp, st.hp + Math.round(st.stats.maxHp * 0.12));
    st.deck.push(rewardCard(st.deck));
    autoMerge(st.deck);
  }
  return stages;
}

const runs = parseInt(process.argv[2] || '400', 10);
for (const deck of STARTER_DECKS) {
  const all = Array.from({ length: runs }, () => run(deck.id));
  const cleared = all.filter(r => r.length === ENCOUNTERS.length && r[r.length - 1].win).length;
  console.log(`\n== ${deck.id} (runs=${runs}, full clear ${(cleared / runs * 100).toFixed(1)}%)`);
  const clearedRuns = all.filter(r => r.length === ENCOUNTERS.length && r[r.length - 1].win);
  if (clearedRuns.length) {
    const tot = f => clearedRuns.reduce((a, r) => a + r.reduce((x, s) => x + f(s), 0), 0) / clearedRuns.length;
    console.log(`   cleared-run totals: time ${tot(s => s.time).toFixed(0)}s cards ${tot(s => s.cardsPlayed).toFixed(1)} grownAtk ${tot(s => s.grownAtk).toFixed(0)} grownDef ${tot(s => s.grownDef).toFixed(0)} grownHp ${tot(s => s.grownHp).toFixed(0)} grownAspd ${tot(s => s.grownAspd).toFixed(2)}`);
  }
  for (let s = 0; s < ENCOUNTERS.length; s++) {
    const reached = all.filter(r => r.length > s);
    const wins = reached.filter(r => r[s].win);
    const avg = (arr, f) => arr.length ? (arr.reduce((a, r) => a + f(r[s]), 0) / arr.length) : 0;
    console.log(`stage ${s + 1}: reach ${reached.length} win% ${reached.length ? (wins.length / reached.length * 100).toFixed(1) : '-'} time ${avg(wins, x => x.time).toFixed(1)}s cards ${avg(wins, x => x.cardsPlayed).toFixed(1)} grown(atk/def/hp/aspd) ${avg(wins, x => x.grownAtk).toFixed(1)}/${avg(wins, x => x.grownDef).toFixed(1)}/${avg(wins, x => x.grownHp).toFixed(0)}/${avg(wins, x => x.grownAspd).toFixed(2)} dmgTaken ${avg(reached, x => x.dmgTaken).toFixed(0)} hpLeft ${avg(wins, x => x.hpLeft).toFixed(0)} deck ${avg(reached, x => x.deckSize).toFixed(1)}`);
  }
}
