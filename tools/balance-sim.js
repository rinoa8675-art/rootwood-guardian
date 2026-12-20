'use strict';
// Headless auto-play balance simulation. Approximates game.js combat:
// hero auto-attack, ki regen, greedy card play, and enemy attacks.
// Random 6-8 card deck, hand of 5; cards are never added. Permanent cards
// raise one stat, temporary cards apply one immediate effect, and there is
// no post-battle permanent-stat reward. No free refill: new cards only
// from paid draws (rising stone cost) or draw cards. Bot paid-draws when
// its hand drops below 2 and it can afford the cost.
// Usage: node tools/balance-sim.js [runsPerDeck]
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8');
const ctx = { console, Math };
vm.createContext(ctx);
vm.runInContext(src + ';this.__x={CARD_DEFS,CARD_IDS,HAND_SIZE,buildRandomStarterDeckIds,ENCOUNTERS,ENEMY_ARCHETYPES,pickEncounterEnemies,BALANCE};', ctx);
const { CARD_DEFS, CARD_IDS, HAND_SIZE, buildRandomStarterDeckIds, ENCOUNTERS, ENEMY_ARCHETYPES, pickEncounterEnemies } = ctx.__x;
// Balance constants come from data.js (same values the game ships).
// Env vars override them for tuning experiments, e.g. KI_REGEN=0.6 node tools/balance-sim.js 1000
const B = { ...ctx.__x.BALANCE };
for (const [env, key] of [['KI_REGEN','kiRegen'],['START_KI','startKi'],['HP_SCALE','enemyHpScale'],['ATK_SCALE','enemyAtkScale'],['BOSS_ATK_SCALE','bossAtkScale'],['BOSS_HP_SCALE','bossHpScale'],['ENRAGE_START','enrageStartSec'],['ENRAGE_PER_SEC','enragePerSec'],['ENRAGE_CAP','enrageCap'],['GROWTH_FULL','growthFullCards'],['GROWTH_LATE','growthLateMult']])
  if (process.env[env] !== undefined) B[key] = parseFloat(process.env[env]);
console.log('BALANCE', JSON.stringify(B));

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let uid = 1;
const makeCard = defId => ({ uid: uid++, defId });


function battle(st, stage) {
  const enc = ENCOUNTERS[stage];
  const hpScale = 1 + stage * B.enemyHpScale, atkScale = 1 + stage * B.enemyAtkScale;
  const isElite = enc.type === 'elite';
  const enemies = pickEncounterEnemies(enc, stage).map(kind => {
    const a = ENEMY_ARCHETYPES[kind];
    const eliteHp = isElite ? (a.role === 'elite' ? B.eliteHpMult : B.escortHpMult) : 1;
    const eliteAtk = isElite ? (a.role === 'elite' ? B.eliteAtkMult : B.escortAtkMult) : 1;
    const maxHp = Math.round(a.hp * eliteHp * (a.kind === 'boss' ? 1 + stage * B.bossHpScale : hpScale));
    return { ...a, maxHp, hp: maxHp,
      atk: Math.round(a.atk * eliteAtk * (a.kind === 'boss' ? 1 + stage * B.bossAtkScale : atkScale)),
      aspd: a.aspd * (isElite && a.role === 'elite' ? B.eliteAspdMult : 1),
      def: a.def + (isElite && a.role === 'elite' ? B.eliteDefBonus : 0),
      critChance: (B.enemyCritChance[a.role] || B.enemyCritChance.normal) + (a.behavior === 'swift' ? 0.05 : 0),
      shieldHp: a.behavior === 'shield' ? Math.round(maxHp * 0.22) : 0,
      atkTimer: Math.random() * 0.35, burn: 0, attackCount: 0, dead: false, march: 1.2 };
  });
  let draw = shuffle([...st.deck]), hand = [], discard = [];
  const drawCards = n => { for (let i = 0; i < n; i++) {
    if (hand.length >= HAND_SIZE) break;
    if (!draw.length) { if (!discard.length) break; draw = shuffle(discard); discard = []; }
    hand.push(draw.pop()); } };
  drawCards(HAND_SIZE);
  let paidDraws = 0;
  st.ki = B.startKi; st.shield = 0; st.permanentPlayed = 0;
  let t = 0, heroTimer = 0, dmgTaken = 0, dmgDealt = 0, cardsPlayed = 0;
  const grown0 = { ...st.stats };
  const alive = () => enemies.filter(e => !e.dead);
  const hitEnemy = (e, amount, drain = 0) => {
    if (e.dead) return;
    if (e.shieldHp > 0) { const ab = Math.min(e.shieldHp, amount); e.shieldHp -= ab; amount -= ab; }
    e.hp -= amount; dmgDealt += amount;
    if (drain > 0) st.hp = Math.min(st.stats.maxHp, st.hp + Math.round(amount * drain));
    if (e.hp <= 0 && !e.dead) { e.dead = true; st.stones += e.reward || 0; }
  };
  const playCard = card => {
    const def = CARD_DEFS[card.defId];
    st.ki -= def.cost;
    hand.splice(hand.indexOf(card), 1); discard.push(card);
    cardsPlayed++;
    if (def.kind === 'permanent') {
      const permanentPlayed = ++st.permanentPlayed;
      const mult = permanentPlayed > B.growthFullCards ? B.growthLateMult : 1;
      const so = {};
      for (const k of Object.keys(def.stat || {}))
        so[k] = k === 'aspd' ? +(def.stat[k] * mult).toFixed(2) : Math.max(mult < 1 ? 1 : 0, Math.round(def.stat[k] * mult));
      if (so.atk) st.stats.atk += so.atk;
      if (so.def) st.stats.def += so.def;
      if (so.aspd) st.stats.aspd = +(st.stats.aspd + so.aspd).toFixed(2);
      if (so.maxHp) { st.stats.maxHp += so.maxHp; st.hp = Math.min(st.stats.maxHp, st.hp + so.maxHp); }
    } else if (def.temp.type === 'damage') {
      const target = alive()[0]; if (target) hitEnemy(target, def.temp.value);
    } else if (def.temp.type === 'heal') {
      st.hp = Math.min(st.stats.maxHp, st.hp + def.temp.value);
    } else if (def.temp.type === 'shield') {
      st.shield += def.temp.value;
    } else if (def.temp.type === 'burn') {
      alive().forEach(e => { e.burn += def.temp.value; });
    } else if (def.temp.type === 'draw') {
      drawCards(def.temp.value);
    }
    // No free refill after playing a card.
  };
  const dt = 0.1;
  while (alive().length && st.hp > 0 && t < 300) {
    t += dt;
    st.ki = Math.min(B.maxKi, st.ki + B.kiRegen * dt);
    // paid draw only (rising cost), when hand is nearly empty
    while (hand.length < 2) {
      const cost = B.drawCostBase + paidDraws * B.drawCostStep;
      if (st.stones < cost || hand.length >= HAND_SIZE) break;
      if (!draw.length && !discard.length) break;
      st.stones -= cost; paidDraws++; drawCards(1);
    }
    // greedy: heal/shield when hurt, else strongest affordable attack, else any
    let guard = 0;
    while (guard++ < 6) {
      const afford = hand.filter(c => CARD_DEFS[c.defId].cost <= st.ki);
      if (!afford.length) break;
      const hurt = st.hp < st.stats.maxHp * 0.55;
      const keyOf = c => {
        const d = CARD_DEFS[c.defId];
        return d.kind === 'permanent' ? Object.keys(d.stat)[0] : d.temp.type;
      };
      const pref = hurt ? ['shield', 'heal', 'def', 'maxHp', 'damage', 'burn', 'atk', 'aspd']
        : ['damage', 'burn', 'atk', 'aspd', 'def', 'maxHp', 'shield', 'heal'];
      const pick = afford.sort((a, b) => pref.indexOf(keyOf(a)) - pref.indexOf(keyOf(b)))[0];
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
        let mult = Math.random() < (e.critChance || 0) ? B.enemyCritMult : 1; // enemy crits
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

function run() {
  const recipe = buildRandomStarterDeckIds();
  const st = { stats: { atk: 12, aspd: 0.72, def: 2, maxHp: 125 }, hp: 125, ki: 4, shield: 0, stones: 25,
    deck: recipe.map(id => makeCard(id)), heroAtkCount: 0, grown: { atk: 0, aspd: 0, def: 0, maxHp: 0 } };
  const stages = [];
  for (let stage = 0; stage < ENCOUNTERS.length; stage++) {
    const r = battle(st, stage);
    stages.push({ stage, ...r, hpLeft: Math.max(0, Math.round(st.hp)), deckSize: st.deck.length });
    if (!r.win) break;
    st.stones += ENCOUNTERS[stage].stones || 0;
    st.hp = Math.min(st.stats.maxHp, st.hp + Math.round(st.stats.maxHp * 0.12));
  }
  return stages;
}

const runs = parseInt(process.argv[2] || '400', 10);
{
  const all = Array.from({ length: runs }, () => run());
  const cleared = all.filter(r => r.length === ENCOUNTERS.length && r[r.length - 1].win).length;
  console.log(`\n== random 6-8 deck (runs=${runs}, full clear ${(cleared / runs * 100).toFixed(1)}%)`);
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
