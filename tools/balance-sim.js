'use strict';
// Headless auto-play balance simulation for the Racine-length structure:
// branching node map (30 scenario nodes, 3 phases), each node a queue of
// combo packs, timed waves + simultaneous attacks, single-target basic
// attack, ki-cost card refill (no stone draw), spawn intensity, card
// reward after every node.
// Policies: BOT=greedy (default, plays cards + ki draws + path choice),
// BOT=nocards (no cards, no prep actions; path choice only),
// BOT=random-reward (random reward/relic/story pick, no merge/purge/reroll),
// BOT=good-deck (greedy pick + reroll + merge + purge weakest).
// Usage: node tools/balance-sim.js [runs]   e.g. BOT=nocards node tools/balance-sim.js 200
// SEED=<n> fixes a per-run seed (run i uses seed+i*const) so configs and
// bots can be compared on paired initial conditions. BJSON='{"lateHpPerLayer":0.05}'
// overrides BALANCE fields for tuning experiments without editing data.js.
//
// Fidelity notes (mirrors js/game.js, audited 2026-12-22):
// - Enemies march in from off-screen (spawn x = bW+46.., stop offset by
//   alive index, ranged +118) with the game's ease/accel movement, and
//   their attack timer only charges once arrived. The 0.66s attack
//   animation also gates the next charge, so the real attack period is
//   0.66 + 1/aspd, not 1/aspd. Hits land after a delay (hero 0.30s,
//   melee 0.34s, ranged 0.55s) and are cancelled if the attacker dies.
//   bW (battle canvas CSS width) defaults to 900; override with BW=.
// - Regen (1.5% maxHp/s), thorns (-3 per surviving hit), burn/poison
//   1s ticks (burn bypasses shield/evasive), aoe/back/pierce bypass
//   evasive, debuffs only apply when damage gets past the shield,
//   attackCount (burst cycle) only counts non-dodged attacks.
// - Stat synergies: atk>=30 crits refund 7 ki, aspd>=1.45 dodge
//   counterattacks for 0.8*atk, def>=10 reflects 50% of blocked damage.
// - Elite relics (all 8 effects), phase-boss story choices, reward
//   reroll and tier-2->3 merges are modelled for the card bots.
// Remaining gaps: bot plays cards instantly with a fixed preference
// order (no human reaction time / timing), no undo, path choice is a
// simple heuristic, battle speed is 1x, hit-stop frames are ignored.
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8');
const ctx = { console, Math };
vm.createContext(ctx);
vm.runInContext(src + ';this.__x={CARD_DEFS,HAND_SIZE,buildRandomStarterDeckIds,pickCardRewardIds,ENEMY_ARCHETYPES,buildEncounterQueue,buildEncounterWaves,waveIntervalFor,generateRunMap,encounterFromNode,tierForLayer,BALANCE,CARD_TIER_MULT,RELIC_DEFS,elementMult,enemyElements};', ctx);
const X = ctx.__x;
const B = { ...X.BALANCE };
for (const [env, key] of [['KI_REGEN','maxKi'],['START_KI','startKi'],['HP_SCALE','enemyHpScale'],['ATK_SCALE','enemyAtkScale'],['ENEMY_ATK_MULT','enemyAtkMult'],['INTENSITY','intensityPerSpawn'],['GROWTH_FULL','growthFullCards'],['GROWTH_LATE','growthLateMult'],['KI_DRAW','kiDrawCost']])
  if (process.env[env] !== undefined) B[key] = parseFloat(process.env[env]);
if (process.env.BJSON) Object.assign(B, JSON.parse(process.env.BJSON));
const BOT = process.env.BOT || 'greedy';
const BW = parseFloat(process.env.BW || '900');
const SEED = process.env.SEED !== undefined ? parseInt(process.env.SEED, 10) : null;
if (process.env.FODDER) B.fodderHpMult = { normal: parseFloat(process.env.FODDER), tank: 0.9, elite: 1, boss: 1 };
console.log('BOT', BOT, 'SEED', SEED, 'BW', BW, 'BALANCE', JSON.stringify(B));

// Seeded RNG (mulberry32) replacing Math.random for paired comparisons.
// data.js helpers default to Math.random, so they pick this up too.
let rngState = 1;
function seedRng(s) { rngState = s >>> 0 || 1; }
if (SEED !== null) {
  Math.random = () => {
    rngState = (rngState + 0x6D2B79F5) >>> 0;
    let t = rngState;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let uid = 1;
const makeCard = defId => ({ uid: uid++, defId, tier: 1 });
function effDef(card) {
  const base = X.CARD_DEFS[card.defId], tier = card.tier || 1;
  if (tier === 1) return base;
  const mult = X.CARD_TIER_MULT[tier - 1];
  const flatStep = base.kind === 'temporary' && ['draw','freeze','cleanse','ki'].includes(base.temp.type);
  const def = { ...base, cost: base.cost + (tier - 1) * (flatStep ? 10 : 20) };
  if (base.kind === 'permanent') {
    const [stat, value] = Object.entries(base.stat)[0];
    def.stat = { [stat]: stat === 'aspd' ? +(value * mult).toFixed(2) : Math.round(value * mult) };
  } else if (base.temp.type === 'draw' || base.temp.type === 'freeze') def.temp = { type: base.temp.type, value: base.temp.value + tier - 1 };
  else if (base.temp.type === 'cleanse') def.temp = { type: 'cleanse', value: (tier - 1) * 3 };
  else if (base.temp.type === 'ki') def.temp = { type: 'ki', value: base.temp.value + (tier - 1) * 10 };
  else def.temp = { type: base.temp.type, value: Math.round(base.temp.value * mult) };
  return def;
}
const hasRelic = (st, id) => st.relics.includes(id);
const RELIC_PREF = ['lantern', 'feather', 'heartwood', 'windbell', 'souljar', 'moss', 'ember', 'dagger'];
function grantRelicChoice(st) {
  // Elite reward: pick 1 of 2 unowned relics; +40 stones if all owned.
  const pool = shuffle(X.RELIC_DEFS.map(r => r.id).filter(id => !hasRelic(st, id)));
  if (!pool.length) { st.stones += 40; return; }
  const choices = pool.slice(0, 2);
  const pick = BOT === 'random-reward'
    ? choices[Math.floor(Math.random() * choices.length)]
    : choices.sort((a, b) => RELIC_PREF.indexOf(a) - RELIC_PREF.indexOf(b))[0];
  st.relics.push(pick);
}

function battle(st, node) {
  const layer = node.layer, tier = X.tierForLayer('scenario', layer);
  const enc = X.encounterFromNode(node);
  const ramp = Math.min(1, layer / B.earlyRampLayers);
  const late = Math.max(0, layer - B.lateStartLayer), late2 = Math.max(0, layer - B.late2StartLayer);
  const hpScale = (1 + layer * B.enemyHpScale) * (B.earlyHpMult + (1 - B.earlyHpMult) * ramp)
    * (1 + late * B.lateHpPerLayer + late2 * B.late2HpPerLayer);
  const atkScale = (1 + layer * B.enemyAtkScale) * (B.earlyAtkMult + (1 - B.earlyAtkMult) * ramp)
    * (1 + late * B.lateAtkPerLayer + late2 * B.late2AtkPerLayer);
  const waves = X.buildEncounterWaves(enc, tier);
  const queue = []; // current wave pending spawns
  const totalMobs = waves.reduce((a, w) => a + w.length, 0);
  let spawned = 0, waveIndex = 0, nextWaveTimer = 0, spawnTimer = 0;
  const startWave = () => {
    if (!waves.length) return;
    const w = waves.shift(); waveIndex++;
    queue.push(...w);
    nextWaveTimer = X.waveIntervalFor(layer, waveIndex);
    spawnTimer = B.waveSpawnGapSec; // first mob steps in at once (game.js)
  };
  startWave();
  const enemies = [];
  const alive = () => enemies.filter(e => !e.dead);
  const spawn = n => {
    for (let i = 0; i < n && queue.length && alive().length < B.waveAliveCap; i++) {
      const kind = queue.shift(), a = X.ENEMY_ARCHETYPES[kind];
      const intensity = (1 + Math.min(B.intensityCap, spawned * B.intensityPerSpawn)) * (1 + Math.max(0, waveIndex - 1) * B.waveBuffPerWave);
      const isEliteEnc = enc.type === 'elite';
      const eliteHp = isEliteEnc ? (a.role === 'elite' ? B.eliteHpMult : B.escortHpMult) : 1;
      const eliteAtk = isEliteEnc ? (a.role === 'elite' ? B.eliteAtkMult : B.escortAtkMult) : 1;
      const maxHp = Math.max(8, Math.round(a.hp * (B.fodderHpMult[a.role] || 1) * eliteHp * intensity *
        (a.kind === 'boss' ? 1 + layer * B.bossHpScale : hpScale)));
      const aliveIdx = alive().length;
      enemies.push({ ...a, maxHp, hp: maxHp,
        atk: Math.max(1, Math.round(a.atk * B.enemyAtkMult * eliteAtk * intensity *
          (a.kind === 'boss' ? 1 + layer * B.bossAtkScale : atkScale))),
        aspd: +(a.aspd * (isEliteEnc && a.role === 'elite' ? B.eliteAspdMult : 1)).toFixed(3),
        def: a.def + (isEliteEnc && a.role === 'elite' ? B.eliteDefBonus : 0),
        critChance: (B.enemyCritChance[a.role] || B.enemyCritChance.normal) + (a.behavior === 'swift' ? 0.05 : 0),
        reward: Math.max(1, Math.round((a.reward || 3) / 3)),
        shieldHp: a.behavior === 'shield' ? Math.round(maxHp * 0.22) : 0,
        atkTimer: Math.random() * 0.35, attackT: 999, burn: hasRelic(st, 'ember') ? 4 : 0, poison: 0, freezeTimer: 0,
        attackCount: 0, dead: false, rewardClaimed: false,
        xPos: BW + 46 + (aliveIdx % 3) * 26, vel: 0,
        marchSpeed: a.kind === 'boss' ? 165 : a.behavior === 'swift' ? 300 : a.role === 'tank' ? 175 : 220 });
      spawned++;
    }
  };
  let draw = shuffle([...st.deck]), hand = [], discard = [];
  const drawCards = n => { for (let i = 0; i < n; i++) {
    if (hand.length >= X.HAND_SIZE) break;
    if (!draw.length) { if (!discard.length) break; draw = shuffle(discard); discard = []; }
    hand.push(draw.pop()); } };
  drawCards(X.HAND_SIZE);
  let kiDraws = 0;
  st.ki = B.startKi; st.shield = st.stats.def + (hasRelic(st, 'heartwood') ? 28 : 0);
  st.permanentPlayed = 0; st.curseT = 0; st.weakenT = 0; st.breakT = 0; st.poison = 0; st.cleanseT = 0;
  let t = 0, heroTimer = 0, dmgTaken = 0, cardsPlayed = 0, tickTimer = 0;
  const pending = []; // {delay, fn} delayed hits, cancelled if attacker dies
  const scheduleHit = (delay, fn) => pending.push({ delay, fn });
  const killCheck = e => {
    if (e.hp <= 0 && !e.dead) {
      e.dead = true;
      if (!e.rewardClaimed) { e.rewardClaimed = true; st.stones += e.reward || 0; }
    }
  };
  // Mirrors dealDamageToEnemy: evasive (unless sweep/pierce), shield
  // absorb (full absorb = no crit ki / dagger heal / thorns), crit ki
  // refund + dagger heal, thorns retaliation if the enemy survives.
  const hitEnemy = (e, amount, opts = {}) => {
    if (!e || e.dead) return;
    if (e.behavior === 'evasive' && !opts.isSweep && Math.random() < 0.18) return;
    amount = Math.max(1, Math.round(amount * X.elementMult(e.kind, opts.element || 'physical')));
    if (e.shieldHp > 0) {
      const ab = Math.min(e.shieldHp, amount); e.shieldHp -= ab; amount -= ab;
      if (amount <= 0) return;
    }
    const dealt = Math.min(amount, e.hp);
    e.hp = Math.max(0, e.hp - amount);
    if (opts.ls > 0 && dealt > 0 && st.hp < st.stats.maxHp) {
      st.lsAcc = (st.lsAcc || 0) + dealt * opts.ls;
      const healAmt = Math.floor(st.lsAcc);
      if (healAmt >= 1) { st.lsAcc -= healAmt; st.hp = Math.min(st.stats.maxHp, st.hp + healAmt); }
    }
    if (opts.isCrit) {
      if (hasRelic(st, 'dagger') && st.hp < st.stats.maxHp)
        st.hp = Math.min(st.stats.maxHp, st.hp + 3);
    }
    if (e.behavior === 'thorns' && e.hp > 0) st.hp = Math.max(1, st.hp - 3);
    killCheck(e);
  };
  const playCard = card => {
    let def = effDef(card);
    // Mirror game.js tempCardScale: offense follows enemy HP curve^0.75,
    // heal/shield enemy ATK curve^0.35, normalized to layer 0 (draw flat).
    if (def.kind === 'temporary' && !['draw','freeze','ki','cleanse','magic'].includes(def.temp.type)) {
      const offense = ['damage','execute','chain','aoe','back','burn','poison'].includes(def.temp.type);
      const ratio = offense ? hpScale / B.earlyHpMult : atkScale / B.earlyAtkMult;
      const mult = Math.pow(ratio, offense ? 0.75 : 0.35);
      def = { ...def, temp: { type: def.temp.type, value: Math.max(1, Math.round(def.temp.value * mult)) } };
    }
    st.ki -= def.cost;
    hand.splice(hand.indexOf(card), 1); discard.push(card);
    cardsPlayed++;
    if (def.kind === 'permanent') {
      const mult = (++st.permanentPlayed) > B.growthFullCards ? B.growthLateMult : 1;
      for (const k of Object.keys(def.stat || {})) {
        const v = k === 'aspd' ? +(def.stat[k] * mult).toFixed(2)
          : Math.max(mult < 1 ? 1 : 0, Math.round(def.stat[k] * mult));
        if (k === 'maxHp') { st.stats.maxHp += v; st.hp = Math.min(st.stats.maxHp, st.hp + v); }
        else if (k === 'def') { st.stats.def += v; st.shield += v; }
        else if (k === 'aspd') st.stats.aspd = +(st.stats.aspd + v).toFixed(2);
        else if (k === 'crit' || k === 'evade')
          st.stats[k] = +(100 * (1 - (1 - st.stats[k] / 100) * (1 - v / 100))).toFixed(1);
        else { st.stats[k] += v; if (k === 'maxKi') st.maxKi = st.stats.maxKi; }
      }
    } else if (def.temp.type === 'execute') {
      const al = alive();
      const target = al.slice().sort((a,b)=>(a.hp/a.maxHp)-(b.hp/b.maxHp))[0];
      if (target) hitEnemy(target, def.temp.value * (target.hp <= target.maxHp*0.35 ? 3 : 1), { isSweep: true, element: 'physical' });
    }
    else if (def.temp.type === 'chain') alive().slice(0,3).forEach(e => hitEnemy(e, def.temp.value, { isSweep: true, element: 'lightning' }));
    else if (def.temp.type === 'freeze') alive().forEach(e => { e.freezeTimer = Math.max(e.freezeTimer||0, def.temp.value * X.elementMult(e.kind,'ice')); });
    else if (def.temp.type === 'poison') alive().forEach(e => { e.poison = (e.poison||0) + Math.max(1, Math.round(def.temp.value * X.elementMult(e.kind,'poison'))); });
    else if (def.temp.type === 'ki') st.ki = Math.min(st.maxKi, st.ki + def.temp.value);
    else if (def.temp.type === 'cleanse') { st.poison = 0; st.curseT = 0; st.weakenT = 0; st.breakT = 0; st.cleanseT = Math.max(st.cleanseT||0, def.temp.value); }
    else if (def.temp.type === 'magic') { const tg = alive()[0]; if (tg) hitEnemy(tg, Math.max(1, Math.round(st.stats.magic * def.temp.value / 100)), { isSweep: true, element: X.enemyElements(tg.kind).weak }); }
    else if (def.temp.type === 'damage') hitEnemy(alive()[0], def.temp.value);
    else if (def.temp.type === 'aoe') alive().forEach(e => hitEnemy(e, def.temp.value, { isSweep: true }));
    else if (def.temp.type === 'back') {
      const al = alive();
      const target = al.filter(e => e.behavior === 'ranged').sort((a, b) => b.xPos - a.xPos)[0]
        || al.slice().sort((a, b) => b.xPos - a.xPos)[0];
      hitEnemy(target, def.temp.value, { isSweep: true });
    }
    else if (def.temp.type === 'heal') {
      const v = hasRelic(st, 'souljar') ? Math.round(def.temp.value * 1.5) : def.temp.value;
      st.hp = Math.min(st.stats.maxHp, st.hp + v);
    }
    else if (def.temp.type === 'shield') st.shield += def.temp.value;
    else if (def.temp.type === 'burn') alive().forEach(e => { e.burn += Math.max(1, Math.round(def.temp.value * X.elementMult(e.kind,'fire'))); });
    else if (def.temp.type === 'draw') drawCards(def.temp.value);
  };
  // Mirrors resolveEnemyAttack (called after the hit delay).
  const resolveEnemyAttack = e => {
    if (e.dead || st.hp <= 0) return;
    const dodge = st.stats.evade;
    if (Math.random() * 100 < dodge) {
      if (st.stats.evade >= 25) hitEnemy(e, Math.max(1, Math.round(st.stats.atk * 0.8)), { ls: st.stats.ls/100 });
      return;
    }
    e.attackCount++;
    let mult = Math.random() < (e.critChance || 0) ? B.enemyCritMult : 1;
    if (e.behavior === 'burst' && e.attackCount % 3 === 0) mult = 1.8;
    if (e.behavior === 'enrage' && e.hp <= e.maxHp * 0.35) mult *= 1.45;
    if (t > B.enrageStartSec) mult *= 1 + Math.min(B.enrageCap, (t - B.enrageStartSec) * B.enragePerSec);
    const effectiveAtk = e.atk * mult;
    const rawAtk = Math.max(1, Math.round(effectiveAtk));
    let rem = rawAtk;
    let totalBlocked = 0;
    if (st.shield > 0) {
      const blocked = Math.min(st.shield, rem); st.shield -= blocked; rem -= blocked;
      totalBlocked += blocked;
    }
    if (st.stats.def >= 40 && totalBlocked > 0 && !e.dead)
      hitEnemy(e, Math.max(1, Math.round(totalBlocked * 0.25)));
    if (rem > 0) { st.hp -= rem; dmgTaken += rem; }
    if (st.stats.thorns > 0 && !e.dead) hitEnemy(e, st.stats.thorns);
    if (!e.dead && rem > 0 && (st.cleanseT||0) <= 0) {
      if (e.behavior === 'venom') st.poison = Math.min(24, (st.poison || 0) + 3);
      if (e.behavior === 'curse') { st.curseT = 4; st.weakenT = 4; }
      if (e.behavior === 'heavy') { st.breakT = 4; st.shield = Math.floor(st.shield / 2); }
      if (e.behavior === 'siphon') st.ki = Math.max(0, st.ki - 7);
      if (e.behavior === 'drain') {
        const drained = Math.min(e.maxHp - e.hp, Math.max(2, Math.round(rem * 0.6)));
        if (drained > 0) e.hp += drained;
      }
    }
  };
  const dt = 0.1;
  while ((alive().length || queue.length || waves.length) && st.hp > 0 && t < 600) {
    t += dt;
    // Delayed hits land first (game.js updatePendingHits).
    for (let i = pending.length - 1; i >= 0; i--) {
      pending[i].delay -= dt;
      if (pending[i].delay <= 0) { const p = pending.splice(i, 1)[0]; p.fn(); }
    }
    if (st.hp <= 0) break;
    if (st.breakT <= 0 && st.shield < st.stats.def)
      st.shield = Math.min(st.stats.def, st.shield + st.stats.def * 0.08 * dt);
    st.ki = Math.min(st.maxKi, st.ki + B.kiRegen * (hasRelic(st, 'lantern') ? 1.28 : 1) * dt);
    if (waves.length) {
      nextWaveTimer -= dt;
      if (!alive().length && !queue.length) nextWaveTimer = Math.min(nextWaveTimer, B.waveBreatherSec);
      if (nextWaveTimer <= 0) startWave();
    }
    spawnTimer += dt;
    if (queue.length && alive().length < B.waveAliveCap && spawnTimer >= B.waveSpawnGapSec) {
      spawnTimer = 0; spawn(1);
    }
    if (BOT !== 'nocards') {
      // Ki refill, mirroring game.js kiDraw(): 10 ki per card (first one
      // free with windbell), ki regen is the limiter. Bot draws when the
      // hand runs low, or with ki to spare, but keeps enough ki to play
      // a card after drawing when possible.
      while (hand.length < X.HAND_SIZE && (draw.length || discard.length)) {
        const cost = (hasRelic(st, 'windbell') && kiDraws === 0) ? 0 : B.kiDrawCost;
        const wantDraw = hand.length <= 2 || st.ki >= cost + 40;
        if (!wantDraw || st.ki < cost) break;
        if (hand.length > 0 && st.ki - cost < 10 && hand.some(c => effDef(c).cost <= st.ki)) break;
        st.ki -= cost; kiDraws++; drawCards(B.kiDrawCards || 1);
      }
      let guard = 0;
      while (guard++ < 6) {
        const afford = hand.filter(c => effDef(c).cost <= st.ki);
        if (!afford.length) break;
        const hurt = st.hp < st.stats.maxHp * 0.55;
        const keyOf = c => { const d = effDef(c);
          return d.kind === 'permanent' ? Object.keys(d.stat)[0] : d.temp.type; };
        const pref = hurt ? ['shield', 'heal', 'freeze', 'def', 'maxHp', 'evade', 'aoe', 'back', 'chain', 'execute', 'burn', 'poison', 'atk', 'aspd', 'crit', 'critDmg', 'pierce', 'ls', 'thorns', 'maxKi', 'magic', 'cleanse', 'ki', 'draw']
          : ['atk', 'aspd', 'crit', 'aoe', 'back', 'chain', 'execute', 'burn', 'poison', 'pierce', 'critDmg', 'maxKi', 'def', 'maxHp', 'evade', 'ls', 'thorns', 'shield', 'heal', 'freeze', 'magic', 'cleanse', 'ki', 'draw'];
        playCard(afford.sort((a, b) => pref.indexOf(keyOf(a)) - pref.indexOf(keyOf(b)))[0]);
        if (!alive().length && !queue.length && !waves.length) break;
      }
    }
    st.cleanseT = Math.max(0, (st.cleanseT||0) - dt); st.curseT = Math.max(0, st.curseT - dt); st.weakenT = Math.max(0, st.weakenT - dt); st.breakT = Math.max(0, st.breakT - dt);
    heroTimer += st.stats.aspd * (st.curseT > 0 ? 0.72 : 1) * dt;
    if (heroTimer >= 1) {
      heroTimer -= 1; // consumed even with no target (game.js)
      const target = alive()[0];
      if (target) {
        st.heroAtkCount++;
        const pierce = st.stats.atk >= 30 && st.heroAtkCount % 3 === 0;
        const crit = Math.random() * 100 < (hasRelic(st, 'feather') ? 100 * (1 - (1 - st.stats.crit / 100) * 0.92) : st.stats.crit);
        const effDef = pierce ? 0 : target.def * (1 - Math.min(100, st.stats.pierce)/100);
        const dmg = Math.max(1, Math.round(st.stats.atk * (st.weakenT > 0 ? 0.75 : 1) * (pierce ? 1.4 : 1) * (crit ? (1 + st.stats.critDmg/100) : 1) - effDef));
        scheduleHit(0.30, () => {
          const liveTarget = !target.dead ? target : alive()[0];
          if (liveTarget) hitEnemy(liveTarget, dmg, { isCrit: crit, isSweep: pierce, ls: st.stats.ls/100 });
        });
      }
    }
    // Enemy movement + attack charging (game.js battleLoop): march to a
    // stop offset, only charge the attack timer once arrived and the
    // previous attack animation (0.66s) has finished.
    alive().forEach((e, idx) => {
      if ((e.freezeTimer||0) > 0) { e.freezeTimer = Math.max(0, e.freezeTimer - dt); e.vel = 0; return; }
      e.attackT = Math.min(999, e.attackT + dt);
      const dynamicOffset = (e.kind === 'boss' ? 92 : 64) + Math.floor(idx / 3) * 44 +
        (e.behavior === 'ranged' ? B.rangedStopBonus : 0);
      const tx = Math.min(BW - 56, BW * 0.36 + dynamicOffset);
      const dist = tx - e.xPos;
      const attacking = e.attackT < 0.66;
      const desiredVel = attacking || Math.abs(dist) <= 1 ? 0
        : Math.sign(dist) * Math.min(e.marchSpeed, Math.max(34, Math.abs(dist) * 3.2));
      const accel = desiredVel === 0 ? 620 : 430;
      e.vel += Math.max(-accel * dt, Math.min(accel * dt, desiredVel - e.vel));
      const prevX = e.xPos;
      e.xPos += e.vel * dt;
      if ((dist < 0 && e.xPos < tx) || (dist > 0 && e.xPos > tx)) { e.xPos = tx; e.vel = 0; }
      const marching = Math.abs(e.xPos - prevX) > 0.08 || Math.abs(e.vel) > 12;
      if (!marching && Math.abs(dist) <= 2 && !attacking) {
        e.atkTimer += e.aspd * dt;
        if (e.atkTimer >= 1) {
          e.atkTimer -= 1; e.attackT = 0;
          scheduleHit(e.behavior === 'ranged' ? B.rangedProjectileSec : 0.34,
            () => resolveEnemyAttack(e));
        }
      }
    });
    // 1s ticks: poison on hero, regen + burn on enemies (burn bypasses
    // shield and evasive, ember relic multiplies it).
    tickTimer += dt;
    if (tickTimer >= 1) {
      tickTimer -= 1;
      if (st.poison > 0) { st.hp -= st.poison; st.poison = Math.max(0, st.poison - 1); }
      const bm = hasRelic(st, 'ember') ? 1.5 : 1;
      alive().forEach(e => {
        if (e.behavior === 'regen' && e.hp > 0 && e.hp < e.maxHp)
          e.hp += Math.min(e.maxHp - e.hp, Math.max(2, Math.round(e.maxHp * 0.015)));
        if (e.poison > 0) { e.hp = Math.max(0, e.hp - Math.max(1, Math.round(e.poison))); e.poison = Math.max(0, e.poison - 1); killCheck(e); }
        if (e.burn > 0) { e.hp = Math.max(0, e.hp - Math.max(1, Math.round(e.burn * bm))); killCheck(e); }
      });
    }
  }
  return { win: !alive().length && !queue.length && !waves.length && st.hp > 0, time: t, dmgTaken,
           cardsPlayed, mobs: totalMobs, killed: totalMobs - alive().length - queue.length - waves.reduce((a,w)=>a+w.length,0) };
}

function chooseNext(st, map, cur) {
  const options = (cur.next || []).map(id => map.layers.flat().find(n => n.id === id)).filter(Boolean);
  if (!options.length) return null;
  if (BOT === 'random-path') return options[Math.floor(Math.random() * options.length)];
  const hpFrac = st.hp / st.stats.maxHp;
  const score = n => {
    let v = 0;
    if (n.type === 'rest') v += hpFrac < 0.55 ? 50 : 5;
    if (n.type === 'elite') v += hpFrac > 0.65 ? 18 : -30;
    if (n.type === 'shop' || n.type === 'event') v += 8;
    v -= n.mobCount * 0.4;
    return v;
  };
  return options.sort((a, b) => score(b) - score(a))[0];
}

function run(runIdx) {
  if (SEED !== null) seedRng((SEED + runIdx * 1013904223) >>> 0);
  const map = X.generateRunMap('scenario');
  const st = { stats: { atk: 14, aspd: 1.00, def: 15, maxHp: 125, crit: 10, critDmg: 75, ls: 0, evade: 6, thorns: 0, pierce: 0, maxKi: B.maxKi, magic: 10 }, hp: 125, ki: B.startKi,
    shield: 0, stones: 25, maxKi: B.maxKi, poison: 0, heroAtkCount: 0, relics: [],
    deck: X.buildRandomStarterDeckIds().map(id => makeCard(id)) };
  let cur = map.layers[0][0];
  const nodes = [];
  for (let step = 0; step < 30 && cur; step++) {
    const r = battle(st, cur);
    nodes.push({ layer: cur.layer, type: cur.type, ...r,
      hpLeft: Math.max(0, Math.round(st.hp)), maxHp: st.stats.maxHp,
      hpFrac: Math.max(0, st.hp) / st.stats.maxHp });
    if (!r.win) break;
    st.stones += cur.stones;
    const healFrac = cur.type === 'rest' ? 0.2 : (hasRelic(st, 'moss') ? 0.1 : 0.03);
    st.hp = Math.min(st.stats.maxHp, st.hp + Math.round(st.stats.maxHp * healFrac));
    st.poison = 0;
    if (BOT !== 'nocards') {
      // Card reward: pick the most useful of 3 (merge-aware). Greedy bots
      // reroll once (10 stones) when none of the 3 is a core card.
      const pref = ['blade','iron','vital','leech','focus','shade','manastone','magic','sweep','chain','aegis','fang','lance','briar','gale','keen','flame','venom','snipe','spring','kiburst','cleanse','drain','draw','frost'];
      let choices = X.pickCardRewardIds(Math.random, cur.layer);
      if (BOT !== 'random-reward' && st.stones >= 10 &&
          Math.min(...choices.map(id => pref.indexOf(id))) >= 7) {
        st.stones -= 10;
        choices = X.pickCardRewardIds(Math.random, cur.layer);
      }
      const pick = BOT === 'random-reward'
        ? choices[Math.floor(Math.random() * choices.length)]
        : choices.sort((a, b) => pref.indexOf(a) - pref.indexOf(b))[0];
      st.deck.push(makeCard(pick));
      // Elite relic + phase-boss story (game.js enterPrepPhase).
      if (cur.type === 'elite') grantRelicChoice(st);
      if (cur.layer === 9) grantRelicChoice(st); // story: relic over 35 stones
      if (cur.layer === 19) { // story: heal 40 vs -18 hp / +45 stones
        const takeHeal = BOT === 'random-reward' ? Math.random() < 0.5
          : st.hp < st.stats.maxHp * 0.75;
        if (takeHeal) st.hp = Math.min(st.stats.maxHp, st.hp + 40);
        else { st.hp = Math.max(1, st.hp - 18); st.stones += 45; }
      }
      // Good-deck bot also purges its weakest card when it can afford it.
      if (BOT === 'good-deck' && st.stones >= 15 && st.deck.length > 8) {
        const weak = [...st.deck].sort((a, b) => pref.indexOf(b.defId) - pref.indexOf(a.defId))[0];
        if (weak && pref.indexOf(weak.defId) >= 18) {
          st.deck.splice(st.deck.indexOf(weak), 1); st.stones -= 15;
        }
      }
      // Merge every possible 3 identical cards (tier 1->2 and 2->3);
      // random-reward never merges.
      if (BOT !== 'random-reward') {
        let merged = true;
        while (merged) {
          merged = false;
          for (const id of pref) for (const tier of [1, 2]) {
            const idxs = st.deck.map((c, i) => c.defId === id && c.tier === tier ? i : -1).filter(i => i >= 0);
            if (idxs.length >= 3) {
              idxs.slice(0, 3).sort((a, b) => b - a).forEach(i => st.deck.splice(i, 1));
              st.deck.push({ uid: uid++, defId: id, tier: tier + 1 });
              merged = true;
            }
          }
        }
      }
      if (st.hp < st.stats.maxHp * 0.45 && st.stones >= 20) {
        st.stones -= 20;
        st.hp = Math.min(st.stats.maxHp, st.hp + Math.round(st.stats.maxHp * 0.2));
      }
    }
    cur = chooseNext(st, map, cur);
  }
  return nodes;
}

const runs = parseInt(process.argv[2] || '200', 10);
const all = Array.from({ length: runs }, (_, i) => run(i));
const cleared = all.filter(r => r.length === 30 && r[29].win);
console.log(`\n== scenario map 30 nodes (runs=${runs}, full clear ${(cleared.length / runs * 100).toFixed(1)}%)`);
const phaseMobs = [0, 1, 2].map(ph => {
  const vals = all.filter(r => r.length > ph * 10 + 9)
    .map(r => r.slice(ph * 10, ph * 10 + 10).reduce((a, n) => a + n.mobs, 0));
  return vals.length ? Math.round(vals.reduce((a, v) => a + v, 0) / vals.length) : 0;
});
console.log(`   avg mobs per phase (reached runs): ${phaseMobs.join(' / ')}`);
if (cleared.length) {
  const tot = f => cleared.reduce((a, r) => a + r.reduce((x, n) => x + f(n), 0), 0) / cleared.length;
  console.log(`   cleared-run totals: battle time ${tot(n => n.time).toFixed(0)}s (${(tot(n => n.time) / 60).toFixed(1)}min) cards ${tot(n => n.cardsPlayed).toFixed(0)} mobs ${tot(n => n.mobs).toFixed(0)}`);
}
const deathLayers = {};
all.filter(r => !r[r.length - 1].win).forEach(r => {
  const l = r[r.length - 1].layer; deathLayers[l] = (deathLayers[l] || 0) + 1;
});
console.log('   death layer distribution:', JSON.stringify(deathLayers));
// Compact curve summary: conditional win% and hp left per layer band.
const band = (lo, hi) => {
  let reach = 0, wins = 0, hpF = 0, hp = 0;
  for (const r of all) for (let l = lo; l <= hi && l < r.length; l++) {
    reach++; if (r[l].win) { wins++; hpF += r[l].hpFrac; hp += r[l].hpLeft; }
  }
  return reach ? `win% ${(wins / reach * 100).toFixed(1)} hpFrac ${wins ? (hpF / wins).toFixed(2) : '-'} hpLeft ${wins ? (hp / wins).toFixed(0) : '-'}` : '-';
};
console.log(`   bands: L0 ${band(0, 0)} | L1-6 ${band(1, 6)} | L7-10 ${band(7, 10)} | L11-12 ${band(11, 12)} | L13-19 ${band(13, 19)} | L20-25 ${band(20, 25)} | L26-29 ${band(26, 29)}`);
for (let l = 0; l < 30; l++) {
  const reached = all.filter(r => r.length > l);
  const wins = reached.filter(r => r[l].win);
  const avg = f => wins.length ? wins.reduce((a, r) => a + f(r[l]), 0) / wins.length : 0;
  console.log(`layer ${l}: reach ${reached.length} win% ${reached.length ? (wins.length / reached.length * 100).toFixed(1) : '-'} time ${avg(n => n.time).toFixed(0)}s cards ${avg(n => n.cardsPlayed).toFixed(1)} mobs ${avg(n => n.mobs).toFixed(0)} hpLeft ${avg(n => n.hpLeft).toFixed(0)} hpFrac ${avg(n => n.hpFrac).toFixed(2)}`);
}
