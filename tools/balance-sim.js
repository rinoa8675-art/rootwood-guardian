'use strict';
// Headless auto-play balance simulation for the Racine-length structure:
// branching node map (30 scenario nodes, 3 phases), each node a queue of
// combo packs (12-20 mobs, 100+ per phase), timed waves + simultaneous
// attacks, single-target basic attack, ki-cost card refill (no stone draw),
// spawn intensity, card reward after every node.
// Policies: BOT=greedy (default, plays cards + ki draws + path choice),
// BOT=nocards, BOT=random-reward (random reward pick, no merge/purge),
// BOT=good-deck (greedy pick + merge + purge weakest).
// Usage: node tools/balance-sim.js [runs]   e.g. BOT=nocards node tools/balance-sim.js 200
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8');
const ctx = { console, Math };
vm.createContext(ctx);
vm.runInContext(src + ';this.__x={CARD_DEFS,HAND_SIZE,buildRandomStarterDeckIds,pickCardRewardIds,ENEMY_ARCHETYPES,buildEncounterQueue,buildEncounterWaves,waveIntervalFor,generateRunMap,encounterFromNode,tierForLayer,BALANCE,CARD_TIER_MULT};', ctx);
const X = ctx.__x;
const B = { ...X.BALANCE };
for (const [env, key] of [['KI_REGEN','kiRegen'],['START_KI','startKi'],['HP_SCALE','enemyHpScale'],['ATK_SCALE','enemyAtkScale'],['ENEMY_ATK_MULT','enemyAtkMult'],['INTENSITY','intensityPerSpawn'],['GROWTH_FULL','growthFullCards'],['GROWTH_LATE','growthLateMult'],['KI_DRAW','kiDrawCost']])
  if (process.env[env] !== undefined) B[key] = parseFloat(process.env[env]);
const BOT = process.env.BOT || 'greedy';
if (process.env.FODDER) B.fodderHpMult = { normal: parseFloat(process.env.FODDER), tank: 0.9, elite: 1, boss: 1 };
console.log('BOT', BOT, 'BALANCE', JSON.stringify(B));

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let uid = 1;
const makeCard = defId => ({ uid: uid++, defId, tier: 1 });
function effDef(card) {
  const base = X.CARD_DEFS[card.defId], tier = card.tier || 1;
  if (tier === 1) return base;
  const mult = X.CARD_TIER_MULT[tier - 1];
  const def = { ...base, cost: base.cost + (tier - 1) * 10 };
  if (base.kind === 'permanent') {
    const [stat, value] = Object.entries(base.stat)[0];
    def.stat = { [stat]: stat === 'aspd' ? +(value * mult).toFixed(2) : Math.round(value * mult) };
  } else if (base.temp.type === 'draw') def.temp = { type: 'draw', value: base.temp.value + tier - 1 };
  else def.temp = { type: base.temp.type, value: Math.round(base.temp.value * mult) };
  return def;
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
  let spawned = 0, waveIndex = 0, nextWaveTimer = 0;
  const startWave = () => {
    if (!waves.length) return;
    const w = waves.shift(); waveIndex++;
    queue.push(...w);
    nextWaveTimer = X.waveIntervalFor(layer, waveIndex);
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
      enemies.push({ ...a, maxHp, hp: maxHp,
        atk: Math.max(1, Math.round(a.atk * B.enemyAtkMult * eliteAtk * intensity *
          (a.kind === 'boss' ? 1 + layer * B.bossAtkScale : atkScale))),
        aspd: a.aspd * (isEliteEnc && a.role === 'elite' ? B.eliteAspdMult : 1),
        def: a.def + (isEliteEnc && a.role === 'elite' ? B.eliteDefBonus : 0),
        critChance: (B.enemyCritChance[a.role] || B.enemyCritChance.normal) + (a.behavior === 'swift' ? 0.05 : 0),
        reward: Math.max(1, Math.round((a.reward || 3) / 3)),
        shieldHp: a.behavior === 'shield' ? Math.round(maxHp * 0.22) : 0,
        atkTimer: Math.random() * 0.35, burn: 0, attackCount: 0, dead: false, march: a.behavior === 'ranged' ? 0.7 : 1.1 });
      spawned++;
    }
  };
  let draw = shuffle([...st.deck]), hand = [], discard = [];
  const drawCards = n => { for (let i = 0; i < n; i++) {
    if (hand.length >= X.HAND_SIZE) break;
    if (!draw.length) { if (!discard.length) break; draw = shuffle(discard); discard = []; }
    hand.push(draw.pop()); } };
  drawCards(X.HAND_SIZE);
  let kiDraws = 0, spawnTimer = 0;
  st.ki = B.startKi; st.shield = 0; st.permanentPlayed = 0; st.curseT = 0; st.weakenT = 0; st.breakT = 0; st.poison = 0;
  let t = 0, heroTimer = 0, dmgTaken = 0, cardsPlayed = 0;
  const hitEnemy = (e, amount) => {
    if (!e || e.dead) return;
    if (e.behavior === 'evasive' && Math.random() < 0.18) return;
    if (e.shieldHp > 0) { const ab = Math.min(e.shieldHp, amount); e.shieldHp -= ab; amount -= ab; }
    e.hp -= amount;
    if (e.hp <= 0 && !e.dead) { e.dead = true; st.stones += e.reward || 0; }
  };
  const playCard = card => {
    let def = effDef(card);
    // Mirror game.js tempCardScale: offense follows enemy HP curve^0.75,
    // heal/shield enemy ATK curve^0.35, normalized to layer 0 (draw flat).
    if (def.kind === 'temporary' && def.temp.type !== 'draw') {
      const offense = ['damage', 'aoe', 'back', 'burn'].includes(def.temp.type);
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
        else if (k === 'aspd') st.stats.aspd = +(st.stats.aspd + v).toFixed(2);
        else st.stats[k] += v;
      }
    } else if (def.temp.type === 'damage') hitEnemy(alive()[0], def.temp.value);
    else if (def.temp.type === 'aoe') alive().forEach(e => hitEnemy(e, def.temp.value));
    else if (def.temp.type === 'back') hitEnemy(alive().filter(e => e.behavior === 'ranged').slice(-1)[0] || alive().slice(-1)[0], def.temp.value);
    else if (def.temp.type === 'heal') st.hp = Math.min(st.stats.maxHp, st.hp + def.temp.value);
    else if (def.temp.type === 'shield') st.shield += def.temp.value;
    else if (def.temp.type === 'burn') alive().forEach(e => { e.burn += def.temp.value; });
    else if (def.temp.type === 'draw') drawCards(def.temp.value);
  };
  const dt = 0.1;
  while ((alive().length || queue.length || waves.length) && st.hp > 0 && t < 600) {
    t += dt;
    st.ki = Math.min(B.maxKi, st.ki + B.kiRegen * dt);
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
      // Ki refill, mirroring game.js kiDraw(): 1 ki per card, ki regen is
      // the limiter. Bot draws when the hand runs low, or with ki to spare,
      // but keeps enough ki to play a card after drawing when possible.
      while (hand.length < X.HAND_SIZE && (draw.length || discard.length)) {
        const cost = B.kiDrawCost;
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
        const pref = hurt ? ['shield', 'heal', 'def', 'maxHp', 'aoe', 'back', 'damage', 'burn', 'atk', 'aspd', 'draw']
          : ['atk', 'aspd', 'aoe', 'back', 'damage', 'burn', 'def', 'maxHp', 'shield', 'heal', 'draw'];
        playCard(afford.sort((a, b) => pref.indexOf(keyOf(a)) - pref.indexOf(keyOf(b)))[0]);
        if (!alive().length && !queue.length && !waves.length) break;
      }
    }
    st.curseT = Math.max(0, st.curseT - dt); st.weakenT = Math.max(0, st.weakenT - dt); st.breakT = Math.max(0, st.breakT - dt);
    heroTimer += st.stats.aspd * (st.curseT > 0 ? 0.72 : 1) * dt;
    if (heroTimer >= 1 && alive().length) {
      heroTimer -= 1; st.heroAtkCount++;
      const target = alive()[0];
      const pierce = st.stats.atk >= 30 && st.heroAtkCount % 3 === 0;
      const crit = Math.random() < 0.10;
      const dmg = Math.max(1, Math.round(st.stats.atk * (st.weakenT > 0 ? 0.75 : 1) * (pierce ? 1.4 : 1) * (crit ? 1.75 : 1) - (pierce ? 0 : target.def)));
      hitEnemy(target, dmg);
      const behind = alive().filter(e => e !== target);
      B.cleaveMults.forEach((mult, ci) => {
        if (behind[ci]) { const e = behind[ci];
          if (e.shieldHp > 0) { const ab = Math.min(e.shieldHp, dmg * mult); e.shieldHp -= ab; }
          e.hp -= Math.max(1, Math.round(dmg * mult));
          if (e.hp <= 0 && !e.dead) { e.dead = true; st.stones += e.reward || 0; } }
      });
    }
    alive().forEach((e, idx) => {
      if (e.march > 0) { e.march -= dt; return; }
      if (e.burn > 0 && Math.random() < dt) hitEnemy(e, e.burn);
      e.atkTimer += e.aspd * dt;
      if (e.atkTimer >= 1) {
        e.atkTimer -= 1; e.attackCount++;
        const dodge = Math.min(35, Math.round(6 + Math.max(0, st.stats.aspd - 1) * 14));
        if (Math.random() * 100 < dodge) return;
        let mult = Math.random() < (e.critChance || 0) ? B.enemyCritMult : 1;
        if (e.behavior === 'burst' && e.attackCount % 3 === 0) mult = 1.8;
        if (e.behavior === 'enrage' && e.hp <= e.maxHp * 0.35) mult *= 1.45;
        if (t > B.enrageStartSec) mult *= 1 + Math.min(B.enrageCap, (t - B.enrageStartSec) * B.enragePerSec);
        let rem = Math.max(Math.ceil(e.atk * mult * 0.4), Math.round(e.atk * mult - st.stats.def * (st.breakT > 0 ? 0.5 : 1)));
        const blocked = Math.min(st.shield, rem); st.shield -= blocked; rem -= blocked;
        st.hp -= rem; dmgTaken += rem;
        if (e.behavior === 'venom') st.poison = Math.min(24, (st.poison || 0) + 3);
        if (e.behavior === 'curse') { st.curseT = 4; st.weakenT = 4; }
        if (e.behavior === 'heavy') st.breakT = 4;
        if (e.behavior === 'siphon') st.ki = Math.max(0, st.ki - 7);
        if (e.behavior === 'drain') e.hp = Math.min(e.maxHp, e.hp + Math.round(rem * 0.6));
      }
    });
    if (Math.abs(t % 1) < dt / 2 && st.poison > 0) { st.hp -= st.poison; st.poison = Math.max(0, st.poison - 1); }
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

function run() {
  const map = X.generateRunMap('scenario');
  const st = { stats: { atk: 14, aspd: 1.00, def: 2, maxHp: 125 }, hp: 125, ki: B.startKi,
    shield: 0, stones: 25, poison: 0, heroAtkCount: 0,
    deck: X.buildRandomStarterDeckIds().map(id => makeCard(id)) };
  let cur = map.layers[0][0];
  const nodes = [];
  for (let step = 0; step < 30 && cur; step++) {
    const r = battle(st, cur);
    nodes.push({ layer: cur.layer, type: cur.type, ...r, hpLeft: Math.max(0, Math.round(st.hp)) });
    if (!r.win) break;
    st.stones += cur.stones;
    const healFrac = cur.type === 'rest' ? 0.4 : 0.08;
    st.hp = Math.min(st.stats.maxHp, st.hp + Math.round(st.stats.maxHp * healFrac));
    st.poison = 0;
    // Card reward: pick the most useful of 3 (merge-aware), skip if weak.
    if (BOT !== 'nocards') {
      const choices = X.pickCardRewardIds(Math.random, cur.layer);
      const pref = ['blade', 'sweep', 'iron', 'aegis', 'gale', 'vital', 'snipe', 'keen', 'drain', 'draw', 'flame'];
      const pick = BOT === 'random-reward'
        ? choices[Math.floor(Math.random() * choices.length)]
        : choices.sort((a, b) => pref.indexOf(a) - pref.indexOf(b))[0];
      st.deck.push(makeCard(pick));
      // Good-deck bot also purges its weakest card when it can afford it.
      if (BOT === 'good-deck' && st.stones >= 15 && st.deck.length > 8) {
        const weak = [...st.deck].sort((a, b) => pref.indexOf(b.defId) - pref.indexOf(a.defId))[0];
        if (weak && pref.indexOf(weak.defId) >= 7) {
          st.deck.splice(st.deck.indexOf(weak), 1); st.stones -= 15;
        }
      }
      // Merge 3 identical tier-1 cards when possible (random-reward never merges).
      for (const id of (BOT === 'random-reward' ? [] : pref)) {
        const idxs = st.deck.map((c, i) => c.defId === id && c.tier === 1 ? i : -1).filter(i => i >= 0);
        if (idxs.length >= 3) {
          idxs.slice(0, 3).sort((a, b) => b - a).forEach(i => st.deck.splice(i, 1));
          st.deck.push({ uid: uid++, defId: id, tier: 2 });
          break;
        }
      }
      if (st.hp < st.stats.maxHp * 0.45 && st.stones >= 20) {
        st.stones -= 20;
        st.hp = Math.min(st.stats.maxHp, st.hp + Math.round(st.stats.maxHp * 0.35));
      }
    }
    cur = chooseNext(st, map, cur);
  }
  return nodes;
}

const runs = parseInt(process.argv[2] || '200', 10);
const all = Array.from({ length: runs }, () => run());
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
for (let l = 0; l < 30; l += 3) {
  const reached = all.filter(r => r.length > l);
  const wins = reached.filter(r => r[l].win);
  const avg = f => wins.length ? wins.reduce((a, r) => a + f(r[l]), 0) / wins.length : 0;
  console.log(`layer ${l + 1}: reach ${reached.length} win% ${reached.length ? (wins.length / reached.length * 100).toFixed(1) : '-'} time ${avg(n => n.time).toFixed(0)}s cards ${avg(n => n.cardsPlayed).toFixed(1)} mobs ${avg(n => n.mobs).toFixed(0)} hpLeft ${avg(n => n.hpLeft).toFixed(0)}`);
}
