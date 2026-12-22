(function() {
'use strict';

// Language switcher binding

function setLang(newLang) {

  if (!I18N[newLang]) return;

  lang = newLang;

  try { localStorage.setItem('rootwood_lang', lang); } catch (e) {}

  applyStaticI18N();

  if (state) {

    if (state.phase === 'battle') {

      const enc = encounterFor();

      const tag = enc.type === 'elite' ? ` [${T().tags.elite}]` : enc.type === 'boss' ? ` [${T().tags.boss}]` : '';

      document.getElementById('stage-banner').textContent = `${stageLabel()}${tag} · 💀 ${state.battleMobTotal}`;

      renderBattleStats();

      renderHand();

    } else if (state.phase === 'deck-setup') {

      renderDeckSetup();

    } else if (state.phase === 'prep') {

      renderPrep();

    } else if (state.phase === 'end') {

      showEndScreen(state.lastWon);

    }

  }

}


function applyStaticI18N() {

  const t = T();

  document.documentElement.lang = lang;

  document.title = t.docTitle;

  document.getElementById('ui-subtitle').textContent = t.subtitle;

  document.getElementById('ui-title').textContent = t.title;

  document.getElementById('ui-rules').innerHTML = t.rules;

  document.getElementById('btn-start').textContent = t.startBtn;

  const toTitleBtn = document.getElementById('btn-to-title');
  if (toTitleBtn) toTitleBtn.textContent = t.toTitleBtn;
  renderModeSelect();

  document.getElementById('ui-prologue-lbl').textContent = t.prologueLbl;

  document.getElementById('ui-prologue-lines').innerHTML = t.prologueLines;

  document.getElementById('btn-prologue-go').textContent = t.prologueGo;

  document.getElementById('btn-prologue-skip').textContent = t.prologueSkip;

  document.getElementById('ui-relic-head').textContent = t.relicHead;

  document.getElementById('btn-next-battle').textContent = t.nextBtn;

  const toRouteBtn = document.getElementById('btn-to-route');
  if (toRouteBtn) toRouteBtn.textContent = t.tabRoute.replace(/^◈\s*/, '') + ' →';
  const backDeckBtn = document.getElementById('btn-back-deck');
  if (backDeckBtn) backDeckBtn.textContent = '← ' + t.tabDeck.replace(/^✦\s*/, '');

  document.getElementById('ui-end-top').textContent = t.endTopCards;

  document.getElementById('btn-restart').textContent = t.restartBtn;


  document.getElementById('map-legend').innerHTML =
    [['#738d9c','normal'],['#f09b38','elite'],['#f5c85b','event'],
     ['#8ef2cb','rest'],['#7cc7ff','shop'],['#e8566d','boss']]
      .map(([c,k]) => `<div class="legend-item"><span class="legend-dot" style="background:${c};"></span>${t.nodeTypes[k]}</div>`).join('');

  document.getElementById('btn-undo-battle').textContent = t.undoBtn;
  renderPauseBtn();
  document.getElementById('btn-undo-prep').textContent = t.undoBtn;


  document.querySelectorAll('.lang-btn').forEach(b => {

    b.classList.toggle('active', b.getAttribute('data-lang') === lang);

  });

}


/* ================= STRICT LANDSCAPE-ONLY ROTATION ================= */

function applyOrientationMode() {

  const vv = window.visualViewport;
  const vpW = Math.round(vv ? vv.width : window.innerWidth);
  const vpH = Math.round(vv ? vv.height : window.innerHeight);
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--vp-w', vpW + 'px');
  rootStyle.setProperty('--vp-h', vpH + 'px');
  rootStyle.setProperty('--vp-top', Math.round(vv ? vv.offsetTop : 0) + 'px');
  rootStyle.setProperty('--vp-left', Math.round(vv ? vv.offsetLeft : 0) + 'px');

  const shouldForce = vpH > vpW; // default landscape: portrait phones get the wide battle layout, sized from visualViewport so browser chrome never clips it

  document.documentElement.classList.toggle('force-landscape', shouldForce);

  requestAnimationFrame(() => {

    resizeTitleCanvas();

    resizeBattleCanvas();

    if (state && state.phase === 'prep') drawNodeMap();

  });

}




/* ================= STATE ================= */

let state = null;

let uidCounter = 1;

let battleSpeed = 1;

let animFrameId = null;

let lastTime = 0;

let particles = [], floaters = [], slashArcs = [];

let impactBursts = [], auraRings = [], windStreaks = [], afterimages = [], speedLines = [], dustPuffs = [], projectiles = [];

let hitShake = 0, hitStop = 0, heroLunge = 0, heroHurt = 0, heroDodge = 0, heroCritPose = 0;
let heroAttack = { t: 999, dur: 0.58, hitAt: 0.30, crit: false };
let pendingHits = [];
const ENEMY_ATTACK_DUR = 0.66;
const ENEMY_ATTACK_HIT_AT = 0.34;
const DEATH_DUR = 1.05;

let noirVignette = 0, impactFrame = 0, prevBiome = 0, biomeFade = 1, lastBiome = 0;

let inkPetals = [];

let scarfPts = Array.from({length: 6}, () => ({x: 0, y: 0}));

let prepStep = 'event', prepTab = 'deck';

let shakeDirX = 0, shakeDirY = 0;

let worldScroll = 0, scrollSpeed = 14;

let loreTimerId = null, uxToastTimer = null;

let undoStack = [];

/* ================= MODES ================= */
let selectedMode = 'scenario';
function abyssUnlocked() {
  try { return localStorage.getItem('rootwood_abyss_unlocked') === '1'; } catch (e) { return false; }
}
function currentMode() { return (state && state.mode) || selectedMode; }
function currentMapNode() {
  if (!state || !state.map) return null;
  const id = state.phase === 'battle' ? state.currentNodeId : state.selectedNodeId;
  return mapNodeById(state.map, id) || mapNodeById(state.map, state.currentNodeId);
}
function reachableNextNodes() {
  if (!state || !state.map) return [];
  const cur = mapNodeById(state.map, state.currentNodeId);
  if (!cur) return state.map.layers[0] || [];
  return (cur.next || []).map(id => mapNodeById(state.map, id)).filter(Boolean);
}
function ensureMapLayers(upToLayer) {
  if (!state.map) state.map = generateRunMap(currentMode());
  if (currentMode() !== 'endless') return;
  while (state.map.layers.length <= upToLayer + 12) {
    const from = state.map.layers.length;
    const chunk = generateMapLayers('endless', from, 10);
    // Stitch the seam between the old last layer and the new chunk.
    const prev = state.map.layers[state.map.layers.length - 1];
    for (const node of prev) {
      node.next = chunk[0].filter(n => Math.abs(n.lane - node.lane) <= 1).map(n => n.id);
    }
    for (const nextNode of chunk[0]) {
      if (!prev.some(n => n.next.includes(nextNode.id))) {
        const nearest = prev.reduce((a, b) =>
          Math.abs(b.lane - nextNode.lane) < Math.abs(a.lane - nextNode.lane) ? b : a);
        nearest.next.push(nextNode.id);
      }
    }
    state.map.layers.push(...chunk);
  }
}
function encounterFor(stageIndex) {
  const idx = stageIndex === undefined ? state.stageIndex : stageIndex;
  if (idx === state.stageIndex) {
    const node = currentMapNode();
    if (node) return encounterFromNode(node);
  }
  return getEncounter(currentMode(), idx);
}
function totalStages() { return MODES[currentMode()].stages; }
function isFinalStage() {
  return currentMode() !== 'endless' && state.stageIndex >= totalStages() - 1;
}
function currentAbyssRule() {
  return currentMode() === 'abyss' && state ? abyssRule(state.stageIndex) : {};
}
function currentHandSize() { return currentAbyssRule().handSize || HAND_SIZE; }
function stageLabel(stageIndex) {
  const t = T(), i = stageIndex === undefined ? state.stageIndex : stageIndex;
  if (currentMode() === 'endless') return t.endlessStage(i + 1);
  if (currentMode() === 'abyss') return t.abyssStage(i + 1);
  const node = currentMapNode();
  const typeName = node ? t.nodeTypes[node.type] : '';
  return t.scenarioStage(phaseForLayer('scenario', i), i + 1, totalStages(),
    t.encounters[tierForLayer('scenario', i)], typeName);
}
function modeRuleText() {
  const t = T();
  const node = currentMapNode();
  const comboText = node ? t.combos[node.combo] : '';
  if (currentMode() === 'endless') {
    return `${comboText} · ${t.enemyBuffPct(Math.round((endlessEnemyMult(state.stageIndex) - 1) * 100))}`;
  }
  if (currentMode() === 'abyss') {
    return `${comboText} · ${t.abyssRules[abyssRule(state.stageIndex).id]} · ` +
      t.enemyBuffPct(Math.round((abyssEnemyMult(state.stageIndex) - 1) * 100));
  }
  return comboText;
}
function renderModeSelect() {
  const t = T();
  document.querySelectorAll('[data-mode]').forEach(btn => {
    const m = btn.getAttribute('data-mode');
    const locked = m === 'abyss' && !abyssUnlocked();
    btn.classList.toggle('active', selectedMode === m);
    btn.classList.toggle('locked', locked);
    btn.querySelector('.mode-name').textContent = locked ? t.abyssLocked : t.modes[m];
    btn.querySelector('.mode-desc').textContent = locked ? '' : t.modeDesc[m];
  });
}


function makeCard(defId, tier = 1) { return { uid: 'c' + (uidCounter++), defId, tier }; }
function cardTier(card) { return Math.min(CARD_MAX_TIER, Math.max(1, (card && card.tier) || 1)); }
// Effective definition for a card instance: same single effect, scaled by
// tier. Merging never adds a second effect (permanent XOR temporary).
function effectiveCardDef(card) {
  const base = CARD_DEFS[card.defId];
  const tier = cardTier(card);
  if (tier === 1) return base;
  const mult = CARD_TIER_MULT[tier - 1];
  // Merging is only a little more ki-efficient than playing the copies
  // separately (tier2: 2.2x effect for 40 ki vs 3x for 60), not 2.4x.
  // Cards whose value scales by a flat step instead of the multiplier
  // (draw/freeze/cleanse/ki) keep the gentler +10/tier.
  const flatStep = base.kind === 'temporary' &&
    ['draw','freeze','cleanse','ki'].includes(base.temp.type);
  const def = { ...base, cost: base.cost + (tier - 1) * (flatStep ? 10 : 20) };
  if (base.kind === 'permanent') {
    const [stat, value] = Object.entries(base.stat)[0];
    def.stat = { [stat]: stat === 'aspd' ? +(value * mult).toFixed(2) : Math.round(value * mult) };
  } else if (base.temp.type === 'draw' || base.temp.type === 'freeze') {
    def.temp = { type: base.temp.type, value: base.temp.value + (tier - 1) };
  } else if (base.temp.type === 'cleanse') {
    def.temp = { type: 'cleanse', value: (tier - 1) * 3 };
  } else if (base.temp.type === 'ki') {
    def.temp = { type: 'ki', value: base.temp.value + (tier - 1) * 10 };
  } else {
    def.temp = { type: base.temp.type, value: Math.round(base.temp.value * mult) };
  }
  return def;
}

// Enemy HP/ATK growth curves for a map layer (single source: startBattle
// spawns with these, temporary cards scale off the same curves).
function enemyCurveScales(stageIndex) {
  let hpScale = 1 + stageIndex * BALANCE.enemyHpScale;
  let atkScale = 1 + stageIndex * BALANCE.enemyAtkScale;
  if (currentMode() === 'endless') {
    const m = endlessEnemyMult(stageIndex);
    hpScale *= m; atkScale *= m;
  } else if (currentMode() === 'abyss') {
    const m = abyssEnemyMult(stageIndex);
    hpScale *= m; atkScale *= m;
  }
  const ramp = Math.min(1, stageIndex / BALANCE.earlyRampLayers);
  hpScale *= BALANCE.earlyHpMult + (1 - BALANCE.earlyHpMult) * ramp;
  atkScale *= BALANCE.earlyAtkMult + (1 - BALANCE.earlyAtkMult) * ramp;
  const late = Math.max(0, stageIndex - BALANCE.lateStartLayer);
  const late2 = Math.max(0, stageIndex - BALANCE.late2StartLayer);
  hpScale *= 1 + late * BALANCE.lateHpPerLayer + late2 * BALANCE.late2HpPerLayer;
  atkScale *= 1 + late * BALANCE.lateAtkPerLayer + late2 * BALANCE.late2AtkPerLayer;
  return { hpScale, atkScale };
}

// Temporary cards keep a meaningful share of late-game enemy stats instead
// of a flat early-game number: offense (damage/aoe/back/burn) follows the
// enemy HP curve, heal/shield the enemy ATK curve, both damped by an
// exponent so they support permanent growth rather than replacing it
// (full-curve scaling tripled the greedy-bot clear rate in simulation).
// Normalized by the layer-0 curve, so the first node plays exactly as
// before in every mode. Draw is unscaled; still one effect per card.
const TEMP_OFFENSE_EXP = 0.75;
const TEMP_DEFENSE_EXP = 0.35;
function tempCardScale(type) {
  if (['draw','freeze','ki','cleanse','magic'].includes(type) || !state) return 1;
  const cur = enemyCurveScales(state.stageIndex || 0);
  const base = enemyCurveScales(0);
  const offense = ['damage','execute','chain','aoe','back','burn','poison'].includes(type);
  const ratio = offense ? cur.hpScale / base.hpScale : cur.atkScale / base.atkScale;
  return Math.pow(ratio, offense ? TEMP_OFFENSE_EXP : TEMP_DEFENSE_EXP);
}
function scaledTempValue(def) {
  return Math.max(1, Math.round(def.temp.value * tempCardScale(def.temp.type)));
}

function buildRandomStarterDeck() {
  return buildRandomStarterDeckIds().map(defId => makeCard(defId));
}

function groupedDeckCards() {
  const grouped = new Map();
  (state.deck || []).forEach(card => {
    const key = card.defId + ':' + cardTier(card);
    const item = grouped.get(key) || { defId: card.defId, tier: cardTier(card), count: 0 };
    item.count++;
    grouped.set(key, item);
  });
  return [...grouped.values()];
}

function starterDeckText() {
  const t = T();
  const list = groupedDeckCards()
    .map(item => `${t.cards[item.defId].name}×${item.count}`)
    .join(' · ');
  return t.starterDeck(t.deckRandom, state.deck.length, list);
}

function hasRelic(id) { return state && state.relics.some(r => r.id === id); }

/* ================= UNDO =================
   One snapshot stack for the current phase (battle or prep). Pushed BEFORE
   a card play or a prep choice, so a mis-tap can be taken back. Cleared
   when entering a new battle or prep phase. */
function snapshotState() {
  return {
    state: JSON.parse(JSON.stringify(state, (k, v) => typeof v === 'function' ? undefined : v)),
    prepStep, prepTab, uidCounter
  };
}
function pushUndo() {
  if (!state) return;
  undoStack.push(snapshotState());
  if (undoStack.length > 20) undoStack.shift();
  updateUndoButtons();
}
function updateUndoButtons() {
  const off = undoStack.length === 0;
  ['btn-undo-battle', 'btn-undo-prep'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.disabled = off;
  });
}
function undoLast() {
  const snap = undoStack.pop();
  if (!snap) return;
  state = snap.state;
  state.relics = (state.relics || []).map(r => RELIC_DEFS.find(d => d.id === r.id)).filter(Boolean);
  prepStep = snap.prepStep; prepTab = snap.prepTab; uidCounter = snap.uidCounter;
  pendingHits = []; heroAttack = { t: 999, dur: 0.58, hitAt: 0.30, crit: false };
  undoStack = [];

  particles = []; floaters = []; slashArcs = []; projectiles = []; impactBursts = []; auraRings = [];
  if (state.phase === 'battle') {
    showScreen('battle'); renderKi(); renderBattleStats(); renderHand(); renderPauseBtn();
    document.getElementById('battle-stones').textContent = state.stones;
  } else if (state.phase === 'prep') {
    showScreen('prep'); renderPrep();
  }
  updateUndoButtons();
  showToast(T().undoDone);
}

function shuffle(arr) {

  for (let i = arr.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [arr[i], arr[j]] = [arr[j], arr[i]];

  }

  return arr;

}



/* ================= RIGGED MOTION CORE =================
   One illustration is split into overlapping head/torso/hips/legs bands.
   Each band gets its own lag, bend and squash, so locomotion and attacks
   read as articulated keyframes instead of a whole-image slide. */
const clamp01 = v => Math.max(0, Math.min(1, v));
const easeOutCubic = v => 1 - Math.pow(1 - clamp01(v), 3);
const easeInCubic = v => Math.pow(clamp01(v), 3);
const easeInOut = v => { v = clamp01(v); return v * v * (3 - 2 * v); };

function scheduleHit(delay, fn) {
  pendingHits.push({ delay, fn });
}

function updatePendingHits(dt) {
  for (let i = pendingHits.length - 1; i >= 0; i--) {
    pendingHits[i].delay -= dt;
    if (pendingHits[i].delay <= 0) {
      const hit = pendingHits.splice(i, 1)[0];
      hit.fn();
    }
  }
}

function startHeroAttack(onHit, opts = {}) {
  heroAttack = { t: 0, dur: opts.dur || 0.58, hitAt: opts.hitAt || 0.30, crit: !!opts.crit };
  heroLunge = 1;
  const pos = getHeroPos();
  spawnDustPuffs(pos.x - 8, pos.y, 3);
  if (onHit) scheduleHit(heroAttack.hitAt, onHit);
}

function heroAttackPhase() {
  const t = heroAttack.t;
  if (t >= heroAttack.dur) return { name: 'idle', p: 0 };
  if (t < 0.18) return { name: 'windup', p: t / 0.18 };
  if (t < heroAttack.hitAt) return { name: 'strike', p: (t - 0.18) / Math.max(0.01, heroAttack.hitAt - 0.18) };
  if (t < 0.42) return { name: 'follow', p: (t - heroAttack.hitAt) / 0.12 };
  return { name: 'recover', p: (t - 0.42) / Math.max(0.01, heroAttack.dur - 0.42) };
}

function heroAttackOffset() {
  const ph = heroAttackPhase();
  if (ph.name === 'windup') return { x: -12 * easeOutCubic(ph.p), y: 5 * easeOutCubic(ph.p) };
  if (ph.name === 'strike') return { x: -12 + 52 * easeOutCubic(ph.p), y: 5 - 11 * Math.sin(ph.p * Math.PI) };
  if (ph.name === 'follow') return { x: 40 - 10 * easeInOut(ph.p), y: -3 + 3 * ph.p };
  if (ph.name === 'recover') return { x: 30 * (1 - easeInOut(ph.p)), y: 0 };
  return { x: 0, y: 0 };
}

function drawRiggedSprite(ctx, img, cx, baseY, w, h, pose = {}) {
  const iw = img.naturalWidth || img.width || 300;
  const ih = img.naturalHeight || img.height || 300;
  const sx = pose.sx || 1, sy = pose.sy || 1;
  const W = w * sx, H = h * sy;
  const bend = pose.bend || 0;          // head/torso lag, in sprite-width units
  const twist = pose.twist || 0;        // upper-body rotation
  const sway = pose.sway || 0;          // gait band sway
  const gait = pose.gait || 0;
  const drop = pose.drop || 0;          // death band separation
  const bands = [
    { top: 0.72, bottom: 1.00, lag: 0.00, rot: 0.25 },  // legs / base
    { top: 0.50, bottom: 0.80, lag: 0.35, rot: 0.55 },  // hips
    { top: 0.26, bottom: 0.58, lag: 0.72, rot: 0.85 },  // torso
    { top: 0.00, bottom: 0.34, lag: 1.00, rot: 1.15 }   // head / crest
  ];
  for (const band of bands) {
    const srcY = band.top * ih;
    const srcH = (band.bottom - band.top) * ih;
    const dstH = (band.bottom - band.top) * H;
    const pivotY = baseY - (1 - band.bottom) * H + drop * band.lag * h * 0.10;
    const offX = bend * band.lag * w + Math.sin(gait + band.lag * 2.1) * sway * w;
    const rot = twist * band.rot + Math.sin(gait + band.lag * 1.7) * sway * 0.55;
    ctx.save();
    ctx.translate(cx + offX, pivotY);
    ctx.rotate(rot);
    ctx.drawImage(img, 0, srcY, iw, srcH, -W / 2, -dstH, W, dstH);
    ctx.restore();
  }
}

function newRun(mode) {

  selectedMode = mode || selectedMode;

  uidCounter = 1;

  state = {

    mode: selectedMode, phase: 'deck-setup', deckSetupConfirmed: false, stageIndex: 0, stones: 25, lastWon: false,

    stats: { atk: 14, aspd: 1.00, def: 15, maxHp: 125, crit: 10, critDmg: 75, ls: 0, evade: 6, thorns: 0, pierce: 0, maxKi: BALANCE.maxKi, magic: 10 },

    grown: { atk: 0, aspd: 0, def: 0, maxHp: 0, crit: 0, critDmg: 0, ls: 0, evade: 0, thorns: 0, pierce: 0, maxKi: 0, magic: 0 },

    hp: 125, shield: 0, paused: false,

    ki: BALANCE.startKi, maxKi: BALANCE.maxKi, kiRegen: BALANCE.kiRegen, battleTime: 0, cardsPlayedThisBattle: 0, enrageWarned: false, kiDrawsThisBattle: 0,

    heroAtkTimer: 0, heroAnim: 0,

    deck: [],

    drawPile: [], hand: [], discardPile: [],

    enemies: [], relics: [], routeChoice: 'std', battleRoute: 'std', heroAtkCount: 0,
    map: null, currentNodeId: null, selectedNodeId: null, visitedNodeIds: [],
    waves: [], waveQueue: [], waveIndex: 0, waveTotal: 0, nextWaveTimer: 0,
    battleMobTotal: 0, battleMobSpawned: 0, spawnTimer: 0, waveHudTimer: 0,

    battleActive: false, waveCleared: false, burnTickTimer: 0,

    relicChoices: [], relicTaken: false, cardRewardChoices: [], cardRewardTaken: true, cardRewardRerolled: false, cardRewardLayer: 0,

    healUsed: false,

    storyStageKey: null, storyResolvedText: '',

    statPulse: {}

  };

  state.map = generateRunMap(selectedMode);
  state.selectedNodeId = state.map.layers[0][0].id;
  state.deck = buildRandomStarterDeck();
  state.drawPile = [...state.deck];

  particles = []; floaters = []; slashArcs = [];

  impactBursts = []; auraRings = []; windStreaks = []; afterimages = []; speedLines = []; dustPuffs = [];

  heroDodge = 0; heroCritPose = 0; shakeDirX = 0; shakeDirY = 0; noirVignette = 0; impactFrame = 0; inkPetals = [];

  showDeckSetup();

}


function renderDeckSetup() {
  if (!state) return;
  const t = T();
  const grouped = groupedDeckCards();
  document.getElementById('deck-setup-title').textContent = t.deckSetupTitle;
  document.getElementById('deck-pack-info').textContent = t.deckPackInfo;
  const confirmBtn = document.getElementById('btn-deck-setup-confirm');
  confirmBtn.textContent = t.deckSetupConfirm;
  confirmBtn.disabled = state.deck.length === 0;
  const chips = grouped.map(item =>
    `<span class="deck-chip kind-${CARD_DEFS[item.defId].kind}"><span class="deck-chip-icon">${CARD_ICONS[item.defId]}</span>${t.cards[item.defId].name}${item.tier > 1 ? ' ' + t.tierStars(item.tier) : ''} · ${cardValueText(effectiveCardDef({ defId: item.defId, tier: item.tier }))} ×${item.count}</span>`
  ).join('');
  document.getElementById('deck-setup-grid').innerHTML =
    `<div class="deck-type-card selected random-deck-card">
      <span class="deck-type-name">${t.deckRandom} · ${state.deck.length}</span>
      <span class="deck-chip-row">${chips}</span>
    </div>`;
}

function showDeckSetup() {

  state.phase = 'deck-setup';
  state.deckSetupConfirmed = false;
  state.battleActive = false;
  showScreen('deck-setup');
  renderDeckSetup();

}


function showScreen(name) {

  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

  document.getElementById('screen-' + name).classList.add('active');

  if (name === 'battle') resizeBattleCanvas();

  if (name === 'prep') drawNodeMap();

}


function showToast(msg, durationMs = 1900) {

  const el = document.getElementById('ux-toast');

  if (!el) return;

  if (uxToastTimer) clearTimeout(uxToastTimer);

  el.textContent = msg; el.classList.add('show');

  uxToastTimer = setTimeout(() => el.classList.remove('show'), durationMs);

}


function showLoreQuote(speaker, text, durationMs = 4200) {

  const el = document.getElementById('lore-quote-bar');

  if (!el) return;

  if (loreTimerId) clearTimeout(loreTimerId);

  el.innerHTML = speaker ? `<strong>${speaker}</strong> "${text}"` : `"${text}"`;

  el.classList.add('show');

  loreTimerId = setTimeout(() => el.classList.remove('show'), durationMs);

}


function resetScarf() {
  const p = getHeroPos();
  scarfPts.forEach((pt, i) => { pt.x = p.x - 14 - i * 8; pt.y = p.y - 72 + i * 2; });
}

function renderKi() {
  if (!state) return;
  const kiPct = Math.round((state.ki / state.maxKi) * 100);
  const miniFill = document.getElementById('ki-mini-fill');
  const miniPct = document.getElementById('ki-mini-pct');
  if (miniFill) miniFill.style.height = `${kiPct}%`;
  if (miniPct) miniPct.textContent = `${T().ki} ${kiPct}%`;
}

function pulseStat(keys) {

  const now = performance.now();

  keys.forEach(k => { state.statPulse[k] = now + 450; });

  renderBattleStats();

}


function renderBattleStats() {

  const el = document.getElementById('battle-stat-bars');

  if (!el || !state) return;

  const s = state.stats;

  const st = T().stats;

  const now = performance.now();

  const row = (key, cls, lbl, val) => {

    const p = state.statPulse[key] && state.statPulse[key] > now ? ' pulse' : '';

    return `<div class="sbar ${cls}${p}"><span>${lbl}</span><span>${val}</span></div>`;

  };

  el.innerHTML =

    row('hp', 'sbar-life', st.hp, `${Math.ceil(state.hp)}/${s.maxHp}${state.shield > 0 ? ` +🛡${Math.ceil(state.shield)}` : ''}`) +

    row('def', 'sbar-armor', st.def, `${Math.ceil(state.shield)}/${s.def}`) +

    row('atk', 'sbar-atk', st.atk, `${s.atk}`) +

    row('aspd', 'sbar-spd', st.aspd, `${s.aspd.toFixed(2)} (+${Math.round((s.aspd - 1) * 100)}%)`) +
    `<div class="sbar-grid">` +
    row('crit', 'sbar-crit', st.crit, `${s.crit}%`) +
    row('critDmg', 'sbar-crit', st.critDmg, `+${s.critDmg}%`) +
    row('ls', 'sbar-ls', st.ls, `${s.ls}%`) +
    row('evade', 'sbar-spd', st.evade, `${s.evade}%`) +
    row('thorns', 'sbar-armor', st.thorns, `${s.thorns}`) +
    row('pierce', 'sbar-atk', st.pierce, `${s.pierce}%`) +
    row('maxKi', 'sbar-shd', st.maxKi, `${s.maxKi}`) +
    row('magic', 'sbar-ls', st.magic, `${s.magic}`) +
    `</div>`;


  document.getElementById('battle-relics').innerHTML = state.relics.map(r => {

    const info = T().relics[r.id];

    return `<div class="relic-mini" title="${info.name}: ${info.desc}">${r.icon}</div>`;

  }).join('');

  document.getElementById('skull-hp').textContent = state.battleMobTotal ? `${remainingMobs()}/${state.battleMobTotal}` : getAliveEnemies().length;
  renderWaveHud();

}


function renderWaveHud() {
  const el = document.getElementById('wave-hud');
  if (!el || !state) return;
  if (!state.battleMobTotal) { el.textContent = ''; return; }
  const nextSec = state.waves && state.waves.length
    ? Math.max(0, Math.ceil(state.nextWaveTimer || 0)) : null;
  const buffPct = Math.round((battleEnrageMult() - 1) * 100);
  const debuffs = T().debuffHud(state.heroPoison || 0,
    Math.ceil(state.heroCurseTimer || 0), Math.ceil(state.heroWeakenTimer || 0),
    Math.ceil(state.heroBreakTimer || 0));
  el.textContent = T().waveHud(state.waveIndex || 1, state.waveTotal || 1,
    remainingMobs(), state.battleMobTotal, getAliveEnemies().length, nextSec, buffPct) +
    (debuffs ? `\n${debuffs}` : '');
}

// Single source for "what the card says" == "what playing it does".
// Abyss penalties and the souljar heal bonus are folded into the printed
// number, so the hand never promises more (or less) than it applies.
function permAppliedValue(stat, value) {
  const mult = currentAbyssRule().growthMult || 1;
  return stat === 'aspd' ? +(value * mult).toFixed(2)
    : Math.max(mult < 1 ? 1 : 0, Math.round(value * mult));
}
function tempAppliedValue(def) {
  const rule = currentAbyssRule();
  if (def.temp.type === 'magic') {
    // Printed = applied: magic always strikes the weakness (1.5x), so
    // the printed number already includes it.
    return Math.max(1, Math.round(state.stats.magic * def.temp.value / 100 * 1.5 * (rule.tempMult || 1)));
  }
  if (def.temp.type === 'cleanse') return def.temp.value;
  let value = scaledTempValue(def);
  if (def.temp.type !== 'draw') value = Math.max(1, Math.round(value * (rule.tempMult || 1)));
  if (def.temp.type === 'shield') value = Math.max(1, Math.round(value * (rule.shieldMult || 1)));
  if (def.temp.type === 'heal' && hasRelic('souljar')) value = Math.round(value * 1.5);
  return value;
}
function cardValueText(def) {
  const t = T();
  if (def.kind === 'permanent') {
    const [stat, raw] = Object.entries(def.stat)[0];
    const value = permAppliedValue(stat, raw);
    const statName = stat === 'maxHp' ? t.stats.hp : t.stats[stat];
    // Base aspd is 1.00, so +0.25 is +25% (was divided by a stale 0.72
    // base and printed +35%).
    const pctStats = ['aspd','crit','critDmg','ls','evade','pierce'];
    const num = stat === 'aspd' ? `+${value.toFixed(2)} (+${Math.round(value * 100)}%)`
      : pctStats.includes(stat) ? `+${value}%` : `+${value}`;
    return `${t.cardKind.permanent} ${statName} ${num}`;
  }
  const name = t.tempNames[def.temp.type];
  if (def.temp.type === 'cleanse') return `${t.cardKind.temporary} ${name}${def.temp.value ? ` +${def.temp.value}s` : ''}`;
  if (def.temp.type === 'draw') return `${t.cardKind.temporary} ${name} ${def.temp.value}`;
  return `${t.cardKind.temporary} ${name} ${tempAppliedValue(def)}`;
}

function buildCardHTML(card, opts = {}) {

  const def = effectiveCardDef(card);
  const tier = cardTier(card);

  const ct = T().cards[card.defId];

  const classes = ['game-card', `ctype-${def.id}`, `kind-${def.kind}`, `tier-${tier}`];

  if (opts.playable) classes.push('playable');

  if (opts.unplayable) classes.push('unplayable');

  const hotkey = opts.hotkey ? `<span class="card-hotkey">${opts.hotkey}</span>` : '';

  return `

    <div class="${classes.join(' ')}" ${opts.attr || ''}>

      <div class="card-head">

        <div class="card-title-wrap">

          <span class="card-name">${ct.name}${tier > 1 ? ' ' + T().tierStars(tier) : ''}</span>

        </div>

        <div class="card-cost">${def.cost}</div>

      </div>

      <div class="card-art">${CARD_ICONS[def.id]}</div>

      <div class="card-body">

        <div class="card-stat">${cardValueText(def)}</div>

        <div class="card-desc">${ct.desc || ''}</div>

      </div>

      ${hotkey}

    </div>

  `;

}


/* ================= BATTLE LOOP ================= */


// Create one enemy instance from the spawn queue. Later spawns in the
// same battle are stronger (intensity), so a long fight keeps escalating
// and cards must keep being played instead of coasting on early growth.
function makeEnemy(ek) {
  const a = ENEMY_ARCHETYPES[ek];
  const spawnIdx = state.battleMobSpawned;
  const waveBuff = 1 + Math.max(0, (state.waveIndex || 1) - 1) * BALANCE.waveBuffPerWave;
  const intensity = (1 + Math.min(BALANCE.intensityCap, spawnIdx * BALANCE.intensityPerSpawn)) * waveBuff;
  const isEliteEnc = state.battleEncType === 'elite';
  const eliteHp = isEliteEnc ? (a.role === 'elite' ? BALANCE.eliteHpMult : BALANCE.escortHpMult) : 1;
  const eliteAtk = isEliteEnc ? (a.role === 'elite' ? BALANCE.eliteAtkMult : BALANCE.escortAtkMult) : 1;
  const fodder = BALANCE.fodderHpMult[a.role] || 1;
  const bossArt = state.battleBossArt;
  const maxHp = Math.max(8, Math.round(a.hp * fodder * eliteHp * intensity *
    (a.kind === 'boss' ? 1 + state.stageIndex * BALANCE.bossHpScale : (state.battleHpScale || 1))));
  const aliveIdx = getAliveEnemies().length;
  const stopOffset = (a.kind === 'boss' ? 92 : 64) + Math.floor(aliveIdx / 3) * 44;
  const spawnX = bW + 46 + (aliveIdx % 3) * 26;
  state.battleMobSpawned++;
  return {
    id: 'e' + spawnIdx, kind: a.kind, role: a.role, behavior: a.behavior,
    sprite: (a.kind === 'boss' && bossArt) ? bossArt.key : a.sprite,
    bossHue: (a.kind === 'boss' && bossArt) ? bossArt.hue : 0,
    bossNo: (a.kind === 'boss' && bossArt) ? bossArt.no : 0,
    tint: a.tint || 0, motion: a.motion || 'stalk',
    reward: Math.max(1, Math.round((a.reward || 3) / 3)),
    maxHp, hp: maxHp,
    atk: Math.max(1, Math.round(a.atk * BALANCE.enemyAtkMult * eliteAtk * intensity *
      (a.kind === 'boss' ? 1 + state.stageIndex * BALANCE.bossAtkScale : (state.battleAtkScale || 1)))),
    aspd: +(a.aspd * (isEliteEnc && a.role === 'elite' ? BALANCE.eliteAspdMult : 1)).toFixed(3),
    def: a.def + (isEliteEnc && a.role === 'elite' ? BALANCE.eliteDefBonus : 0),
    size: a.size * (isEliteEnc && a.role === 'elite' ? 1.12 : 1),
    critChance: (BALANCE.enemyCritChance[a.role] || BALANCE.enemyCritChance.normal) +
      (a.behavior === 'swift' ? 0.05 : 0),
    isEliteLead: isEliteEnc && a.role === 'elite',
    xPos: spawnX, stopOffset, laneY: [-24, 0, 18][aliveIdx % 3], waveNo: state.waveIndex || 1,
    marchSpeed: a.kind === 'boss' ? 165 : a.behavior === 'swift' ? 300 : a.role === 'tank' ? 175 : 220, knockback: 0,
    shieldHp: a.behavior === 'shield' ? Math.round(maxHp * 0.22) : 0, attackCount: 0, regenTimer: 0, rewardClaimed: false,
    atkTimer: Math.random() * 0.35, burn: hasRelic('ember') ? 4 : 0, poison: 0, freezeTimer: 0,
    lunge: 0, hurt: 0, attackAnim: 0, attackT: 999, vel: 0, gaitPhase: Math.random() * Math.PI * 2, stepMark: 0, deathTimer: 0, marching: false, animTime: Math.random() * 10, bobOffset: Math.random() * Math.PI * 2, dead: false
  };
}
function spawnNextEnemies(count) {
  let spawned = 0;
  while (spawned < count && state.waveQueue && state.waveQueue.length &&
         getAliveEnemies().length < BALANCE.waveAliveCap) {
    state.enemies.push(makeEnemy(state.waveQueue.shift()));
    spawned++;
  }
  return spawned;
}
// Waves arrive on the clock: the next wave marches in whether or not the
// previous one is dead, so slow clearing stacks simultaneous attackers.
function startNextWave() {
  if (!state.waves || !state.waves.length) return false;
  const wave = state.waves.shift();
  state.waveIndex = (state.waveTotal - state.waves.length);
  state.waveQueue = (state.waveQueue || []).concat(wave);
  state.nextWaveTimer = waveIntervalFor(state.stageIndex, state.waveIndex);
  state.spawnTimer = BALANCE.waveSpawnGapSec; // first mob steps in at once
  if (state.waveIndex > 1) showToast(T().waveIncoming(state.waveIndex, state.waveTotal, wave.length), 1800);
  renderWaveHud();
  return true;
}
function remainingMobs() {
  const queued = (state.waveQueue ? state.waveQueue.length : 0) +
    (state.waves ? state.waves.reduce((a, w) => a + w.length, 0) : 0);
  return getAliveEnemies().length + queued;
}

function startBattle() {

  // The first battle of every run must pass through the starter-deck screen,
  // including when the prologue is skipped or the player retries.
  if (state.stageIndex === 0 && !state.deckSetupConfirmed) {

    showDeckSetup();

    return;

  }

  ensureMapLayers(state.stageIndex);
  if (state.selectedNodeId) state.currentNodeId = state.selectedNodeId;
  const enc = encounterFor();

  undoStack = [];

  state.phase = 'battle';

  state.battleActive = true;

  state.waveCleared = false;

  state.shield = state.stats.def + (hasRelic('heartwood') ? 28 : 0);
  state.paused = false; renderPauseBtn();

  const rule = currentAbyssRule();
  state.kiRegen = BALANCE.kiRegen * (rule.kiRegenMult || 1);
  state.maxKi = state.stats.maxKi;
  if (rule.startHpCapMult) {
    state.hp = Math.min(state.hp, Math.round(state.stats.maxHp * rule.startHpCapMult));
  }
  state.ki = Math.min(state.maxKi, BALANCE.startKi);
  state.battleTime = 0; state.cardsPlayedThisBattle = 0; state.enrageWarned = false;

  showScreen('battle');

  resizeBattleCanvas();

  resetScarf();

  renderKi();

  state.heroAtkTimer = 0; state.burnTickTimer = 0;

  heroLunge = 0; heroHurt = 0; heroDodge = 0; heroCritPose = 0; hitStop = 0; scrollSpeed = 72;
  heroAttack = { t: 999, dur: 0.58, hitAt: 0.30, crit: false }; pendingHits = [];


  // Enemy scaling by map layer (30 scenario layers): HP grows faster
  // than attack so late fights stay long without one-shotting the hero.
  // Endless/abyss compound on top of the same layer curve.
  const { hpScale, atkScale } = enemyCurveScales(state.stageIndex);
  state.battleHpScale = hpScale; state.battleAtkScale = atkScale;
  state.battleEncType = enc.type;
  const bossArt = enc.type === 'boss' ? bossArtFor(currentMode(), state.stageIndex) : null;
  state.battleBossArt = bossArt;
  if (bossArt) ensureArt(bossArt.key);

  state.heroPoison = 0; state.heroCurseTimer = 0; state.heroCleanseTimer = 0;
  state.heroWeakenTimer = 0; state.heroBreakTimer = 0;

  // Wave defense: the node is split into timed waves. Wave 1 marches in
  // now; later waves arrive on the clock even if this one is still alive.
  state.waves = buildEncounterWaves(enc, tierForLayer(currentMode(), state.stageIndex));
  state.waveTotal = state.waves.length;
  state.waveIndex = 0;
  state.waveQueue = [];
  state.battleMobTotal = state.waves.reduce((a, w) => a + w.length, 0);
  state.battleMobSpawned = 0;
  state.spawnTimer = 0;
  state.waveHudTimer = 0;
  state.enemies = [];
  startNextWave();


  state.drawPile = shuffle([...state.deck]);

  state.hand = []; state.discardPile = []; state.kiDrawsThisBattle = 0;

  drawCards(currentHandSize());


  const tag = enc.type === 'elite' ? ` [${T().tags.elite}]` : enc.type === 'boss' ? ` [${T().tags.boss}]` : '';

  document.getElementById('battle-stones').textContent = state.stones;

  document.getElementById('stage-banner').textContent = `${stageLabel()}${tag}`;
  const ruleText = modeRuleText();
  if (ruleText) showToast(ruleText, 2600);

  document.getElementById('wave-toast').classList.remove('show');

  document.getElementById('lore-quote-bar').classList.remove('show');


  const lead = currentMode() === 'scenario' ? state.enemies.find(e => T().bossLore[e.kind]) : null;

  if (lead) showLoreQuote(T().enemies[lead.kind], T().bossLore[lead.kind].appear, 4400);


  showScreen('battle');

  renderBattleStats();

  renderHand();

  lastTime = performance.now();

  if (animFrameId) cancelAnimationFrame(animFrameId);

  animFrameId = requestAnimationFrame(battleLoop);

}


function drawCards(count) {

  let drawn = 0;

  for (let i = 0; i < count; i++) {

    if (state.hand.length >= currentHandSize()) break;

    if (state.drawPile.length === 0) {

      if (state.discardPile.length === 0) break;

      state.drawPile = shuffle([...state.discardPile]);

      state.discardPile = [];

    }

    state.hand.push(state.drawPile.pop()); drawn++;

  }

  return drawn;

}

function kiDrawCost() {
  if (hasRelic('windbell') && !(state.kiDrawsThisBattle > 0)) return 0;
  return BALANCE.kiDrawCost * (currentAbyssRule().kiDrawMult || 1);
}

// Ki draw (Racine-style refill): spend ki, not stones, to draw a card.
// Ki regen is the limiter, so the hand cannot cycle for free, but a
// starter deck is never stranded with an empty hand and no way back.
function kiDraw() {

  if (!state || !state.battleActive || state.waveCleared || state.paused) return;

  if (state.hand.length >= currentHandSize()) return;

  const cost = kiDrawCost();

  if (state.ki < cost) return;

  if (!state.drawPile.length && !state.discardPile.length) return;

  pushUndo();

  state.ki -= cost; state.kiDrawsThisBattle = (state.kiDrawsThisBattle || 0) + 1;

  drawCards(BALANCE.kiDrawCards);

  AudioEngine.playCard(1); renderHand(); renderKi();

}

function renderKiDrawBtn() {

  const btn = document.getElementById('btn-ki-draw');

  if (!btn || !state) return;

  const t = T(), full = state.hand.length >= currentHandSize(), cost = kiDrawCost();

  btn.textContent = full ? t.drawBtnFull : t.drawBtn(cost);

  btn.disabled = !state.battleActive || state.waveCleared || full || state.ki < cost;

}

function renderHand() {

  const row = document.getElementById('hand-row');

  if (!row || !state) return;

  // Fixed 6 slots: empty slots stay as placeholders so the battle
  // arena height never moves as cards are played or drawn.
  const slots = [];
  for (let i = 0; i < HAND_SIZE; i++) {
    const card = state.hand[i];
    if (!card) { slots.push('<div class="hand-slot-empty" aria-hidden="true"></div>'); continue; }
    const def = effectiveCardDef(card);
    const canPlay = state.battleActive && !state.waveCleared && !state.paused && state.ki >= def.cost;
    slots.push(buildCardHTML(card, { playable: canPlay, unplayable: !canPlay, hotkey: i + 1, attr: `data-hand-idx="${i}"` }));
  }
  row.innerHTML = slots.join('');

  row.querySelectorAll('[data-hand-idx]').forEach(el => {

    el.addEventListener('click', () => { AudioEngine.init(); playHandCard(parseInt(el.getAttribute('data-hand-idx'), 10)); });

  });

  renderKiDrawBtn();

  updateUndoButtons();

}


function getAliveEnemies() { return state.enemies.filter(e => !e.dead && e.hp > 0); }


function applyStatBoost(rawStatObj) {

  if (!rawStatObj) return;

  // Apply exactly the printed value (only an announced abyss growth
  // penalty scales it, and cardValueText prints that scaled number).
  const statObj = {};
  for (const k of Object.keys(rawStatObj)) statObj[k] = permAppliedValue(k, rawStatObj[k]);

  const keys = [], pos = getHeroPos(), st = T().stats;
  const colors = { atk:'#ffe394', aspd:'#8ef2cb', def:'#a8d1f5', maxHp:'#8ef2cb',
    crit:'#ffd166', critDmg:'#ff8fa3', ls:'#ff6b9d', evade:'#b8c0ff',
    thorns:'#95d5b2', pierce:'#caf0f8', maxKi:'#f5cc53', magic:'#e0aaff' };
  const pctStats = ['crit','critDmg','ls','evade','pierce'];
  for (const [stat, value] of Object.entries(statObj)) {
    if (!value) continue;
    if (stat === 'aspd') {
      state.stats.aspd = +(state.stats.aspd + value).toFixed(2);
      state.grown.aspd = +(state.grown.aspd + value).toFixed(2);
    } else if (stat === 'crit' || stat === 'evade') {
      // Complement product: actual = 1 - prod(1 - p_i). A +3% card on
      // top of 10% gives 12.7%, never reaching 100% (no invincibility).
      const old = state.stats[stat] || 0;
      state.stats[stat] = +(100 * (1 - (1 - old / 100) * (1 - value / 100))).toFixed(1);
      state.grown[stat] = (state.grown[stat] || 0) + value;
    } else {
      state.stats[stat] = (state.stats[stat] || 0) + value;
      state.grown[stat] = (state.grown[stat] || 0) + value;
      if (stat === 'maxHp') state.hp = Math.min(state.stats.maxHp, state.hp + value);
      if (stat === 'def') state.shield += value;
      if (stat === 'maxKi') { state.maxKi = state.stats.maxKi; renderKi(); }
    }
    keys.push(stat === 'maxHp' ? 'hp' : stat);
    const label = stat === 'maxHp' ? st.hp : st[stat];
    const num = stat === 'aspd' ? `+${value.toFixed(2)}`
      : pctStats.includes(stat) ? `+${value}%` : `+${value}`;
    const actual = (stat === 'crit' || stat === 'evade') ? ` → ${state.stats[stat]}%` : '';
    spawnFloater(pos.x, pos.y - 54, `${label} ${num}${actual}`, colors[stat] || '#ffe394', 11);
  }



  if (keys.length) {

    pulseStat(keys); AudioEngine.playStatUp(); spawnBurst(pos.x, pos.y - 22, '#ffe394', 10);

    const ringCol = keys[0] === 'atk' ? '#ffe394' : keys[0] === 'aspd' ? '#6df0a8' : keys[0] === 'def' ? '#a8d1f5' : '#8ef2cb';

    auraRings.push({ x: pos.x, y: pos.y - 2, r: 10, maxR: 34, color: ringCol, life: 1.0 });

    auraRings.push({ x: pos.x, y: pos.y - 14, r: 7, maxR: 28, color: '#fff8de', life: 0.85 });

  }

}


function applyTemporaryCard(def) {
  const pos = getHeroPos();
  const { type } = def.temp;
  let value = tempAppliedValue(def);
  if (type === 'execute') {
    // Finisher, not a second basic attack: hunts the lowest-HP enemy and
    // hits 3x once it is at 35% HP or less.
    const alive = getAliveEnemies();
    const target = alive.slice().sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
    if (target) {
      const finishing = target.hp <= target.maxHp * 0.35;
      if (finishing) {
        const ep = getEnemyPos(target);
        spawnFloater(ep.x, enemyHeadY(target) - 24, `⚔ ${T().tempNames.execute}!`, '#ff4757', 17, true, 'crit');
      }
      dealDamageToEnemy(target, value * (finishing ? 3 : 1), finishing, 0, 0, true, 'physical');
    }
  } else if (type === 'chain') {
    getAliveEnemies().slice(0, 3).forEach(enemy =>
      dealDamageToEnemy(enemy, value, false, 0, 0, true, 'lightning'));
  } else if (type === 'freeze') {
    getAliveEnemies().forEach(enemy => {
      const dur = +(value * elementMult(enemy.kind, 'ice')).toFixed(1);
      enemy.freezeTimer = Math.max(enemy.freezeTimer || 0, dur);
      const ep = getEnemyPos(enemy);
      spawnFloater(ep.x, enemyHeadY(enemy), `❄ ${dur}s`, '#a9d6e5', 13, true);
    });
  } else if (type === 'poison') {
    getAliveEnemies().forEach(enemy => {
      const stacks = Math.max(1, Math.round(value * elementMult(enemy.kind, 'poison')));
      enemy.poison = (enemy.poison || 0) + stacks;
      const ep = getEnemyPos(enemy);
      spawnFloater(ep.x, ep.y - 48 * enemy.size, `☠ +${stacks}`, '#b6f09c', 12, true);
    });
  } else if (type === 'cleanse') {
    state.heroPoison = 0; state.heroCurseTimer = 0;
    state.heroWeakenTimer = 0; state.heroBreakTimer = 0;
    if (value > 0) state.heroCleanseTimer = Math.max(state.heroCleanseTimer || 0, value);
    spawnFloater(pos.x, pos.y - 84, `✦ ${T().tempNames.cleanse}`, '#8ef2cb', 15, true, 'heal');
    renderWaveHud();
  } else if (type === 'magic') {
    const target = getAliveEnemies()[0];
    if (target) {
      const weak = enemyElements(target.kind).weak;
      const icon = { fire:'🔥', ice:'❄', lightning:'⚡', poison:'☠', physical:'⚔' }[weak];
      const ep = getEnemyPos(target);
      spawnFloater(ep.x, enemyHeadY(target) - 24, `${icon} ${T().tempNames.magic}`, '#e0aaff', 15, true);
      dealDamageToEnemy(target, value, false, 0, 0, true, null);
    }
  } else if (type === 'ki') {
    state.ki = Math.min(state.maxKi, state.ki + value);
    spawnFloater(pos.x, pos.y - 58, `키 +${value}`, '#f5cc53', 13, true);
    renderKi();
  } else if (type === 'damage') {
    const target = getAliveEnemies()[0];
    if (target) dealDamageToEnemy(target, value, false);
  } else if (type === 'aoe') {
    // Temporary strategy card: one effect only, hits every enemy on screen.
    getAliveEnemies().forEach(enemy => dealDamageToEnemy(enemy, value, false, 0, 0, true));
  } else if (type === 'back') {
    // Temporary strategy card: snipes the rearmost enemy, ranged first,
    // so back-line shooters and debuffers can be removed before they stack.
    const alive = getAliveEnemies();
    const target = alive.filter(e => e.behavior === 'ranged')
      .sort((a, b) => b.xPos - a.xPos)[0] ||
      alive.slice().sort((a, b) => b.xPos - a.xPos)[0];
    if (target) dealDamageToEnemy(target, value, false, 0, 0, true);
  } else if (type === 'heal') {
    const healed = Math.min(value, state.stats.maxHp - state.hp);
    state.hp += healed;
    spawnFloater(pos.x, pos.y - 84, `♥ +${Math.round(healed)}`, '#5df0a0', 17, true, 'heal');
  } else if (type === 'shield') {
    state.shield += value;
    spawnFloater(pos.x, pos.y - 58, `🛡 +${value}`, '#a8d1f5', 12, true);
    pulseStat(['hp']);
  } else if (type === 'draw') {
    const drawn = drawCards(value);
    spawnFloater(pos.x, pos.y - 58, `🂠 +${drawn}`, '#8ef2cb', 12, true);
  } else if (type === 'burn') {
    getAliveEnemies().forEach(enemy => {
      const stacks = Math.max(1, Math.round(value * elementMult(enemy.kind, 'fire')));
      enemy.burn += stacks;
      const ep = getEnemyPos(enemy);
      spawnFloater(ep.x, ep.y - 48 * enemy.size, `🔥 +${stacks}`, '#ff944d', 12, true);
    });
  }
  AudioEngine.playStatUp();
  spawnBurst(pos.x, pos.y - 24, def.color, 10);
}

function playHandCard(idx) {

  if (!state.battleActive || state.waveCleared || state.paused) return;

  const card = state.hand[idx];

  if (!card) return;

  const def = effectiveCardDef(card);

  if (state.ki < def.cost) return;

  pushUndo();

  state.ki -= def.cost;

  state.hand.splice(idx, 1);

  state.discardPile.push(card);

  AudioEngine.playCard(def.cost);

  const hpPos = getHeroPos();

  spawnBurst(hpPos.x, hpPos.y - 28, '#f4f1ea', 12);

  // Permanent cards only raise a stat; temporary cards only apply their
  // immediate effect. A card never does both.
  if (def.kind === 'permanent') {
    state.cardsPlayedThisBattle = (state.cardsPlayedThisBattle || 0) + 1;
    applyStatBoost(def.stat);
  } else {
    applyTemporaryCard(def);
  }

  renderBattleStats(); renderHand(); checkBattleEnd();

}

function dealDamageToEnemy(enemy, amount, isCrit, addBurn = 0, extraDrain = 0, isSweep = false, element = 'physical') {

  if (enemy.dead) return;

  const ep0 = getEnemyPos(enemy);
  const eMult = elementMult(enemy.kind, element);
  if (eMult !== 1) {
    amount = Math.max(1, Math.round(amount * eMult));
    spawnFloater(ep0.x + 22, enemyHeadY(enemy) - 18,
      eMult > 1 ? `🔥${T().weakWord}` : T().resistWord,
      eMult > 1 ? '#ffb03a' : '#9aa5b1', 11, true);
  }

  if (enemy.behavior === 'evasive' && !isSweep && Math.random() < 0.18) {
    spawnFloater(ep0.x, enemyHeadY(enemy), T().dodgeWord, '#8ef2cb', 14, true);
    return;
  }

  if (enemy.shieldHp > 0) {
    const absorbed = Math.min(enemy.shieldHp, amount);
    enemy.shieldHp -= absorbed; amount -= absorbed;
    spawnFloater(ep0.x + 18, enemyHeadY(enemy) + 16, `🛡-${absorbed}`, '#a8d1f5', 13);
    if (amount <= 0) { enemy.hurt = 0.6; return; }
  }

  const dealt = Math.min(amount, enemy.hp);
  enemy.hp = Math.max(0, enemy.hp - amount);

  enemy.hurt = 1.0;

  enemy.knockback = Math.min(14, enemy.knockback + (enemy.behavior === 'heavy' ? 2 : isCrit ? 12 : isSweep ? 9 : 7));

  const ep = getEnemyPos(enemy);


  const hitY = ep.y - 20 * enemy.size;

  slashArcs.push({ x: ep.x - 8, y: hitY, life: 1.0, crit: isCrit, sweep: isSweep || isCrit, angle: isSweep ? 0 : (-0.3 + Math.random() * 0.6) });

  impactBursts.push({ x: ep.x - 4, y: hitY, r: isCrit ? 22 : 12, color: isCrit ? '#ffe07d' : '#ffffff', tint: isCrit ? '#ff4f5e' : '#8ef2cb', rays: isCrit ? 10 : 6, life: 1.0 });

  spawnDustPuffs(ep.x, ep.y, isCrit ? 5 : 3);

  spawnFloater(ep.x + (Math.random() * 16 - 8), enemyHeadY(enemy),
    isCrit ? `★${T().critWord} ${amount}!` : `-${amount}`,
    isCrit ? '#ffe14d' : '#ffffff', isCrit ? 24 : 16, isCrit, isCrit ? 'crit' : 'dmg');

  spawnBurst(ep.x, hitY, isCrit ? '#ffe394' : '#fff8e8', isCrit ? 15 : 8);

  spawnInkPetals(ep.x, hitY, isCrit ? 9 : 4, isCrit ? 0.6 : 0.38);

  if (isCrit) {

    heroCritPose = 1.0;


    hitStop = 0.07;

    impactFrame = 0.068;

    noirVignette = Math.min(0.68, noirVignette + 0.5);

    hitShake = Math.min(10, hitShake + 7.5);

    shakeDirX = 1; shakeDirY = -0.35;


    for (let i = 0; i < 7; i++) {

      speedLines.push({ x: ep.x + (Math.random() * 48 - 24), y: hitY + (Math.random() * 36 - 18), len: 30 + Math.random() * 38, angle: -0.25 + (Math.random() * 0.14 - 0.07), color: i % 2 === 0 ? '#e63946' : '#0f131a', life: 1.0 });

    }

    auraRings.push({ x: ep.x - 4, y: hitY, r: 8, maxR: 48, color: '#e63946', life: 0.9 });

  } else {

    if (isSweep) noirVignette = Math.min(0.45, noirVignette + 0.25);

    hitShake = Math.min(8, hitShake + (isSweep ? 4.5 : 2.8));

    shakeDirX = 0.8; shakeDirY = 0.15;

  }

  AudioEngine.playSlash(isCrit);


  if (addBurn > 0) { enemy.burn += addBurn; spawnFloater(ep.x + 18, ep.y - 34 * enemy.size, `${T().burnWord} +${addBurn}`, '#ff944d', 12); }

  const lsRatio = extraDrain;

  if (lsRatio > 0 && dealt > 0 && (state.hp < state.stats.maxHp)) {

    // Fractional accumulator: +1% lifesteal on a 14-damage hit is 0.14 HP,
    // not a guaranteed 1 HP (that was ~7% in practice). Carry the
    // remainder so the printed % is the real %.
    state.lsAcc = (state.lsAcc || 0) + dealt * lsRatio;
    const healAmt = Math.floor(state.lsAcc);
    if (healAmt >= 1) {
      state.lsAcc -= healAmt;
      healHero(healAmt);
      const hpPos = getHeroPos();
      spawnFloater(hpPos.x - 14, hpPos.y - 84, `♥ +${healAmt}`, '#5df0a0', 15, true, 'heal');
    }

  }

  if (isCrit && hasRelic('dagger') && state.hp < state.stats.maxHp) {
    state.hp = Math.min(state.stats.maxHp, state.hp + 3);
    const hpPos2 = getHeroPos();
    spawnFloater(hpPos2.x + 20, hpPos2.y - 96, '♥ +3', '#5df0a0', 14, true, 'heal');
  }

  if (enemy.behavior === 'thorns' && enemy.hp > 0) {
    state.hp = Math.max(1, state.hp - 3);
    spawnFloater(getHeroPos().x, getHeroPos().y - 80, '-3 🌵', '#ff8a96', 14, false, 'dmg');
  }

  if (enemy.hp <= 0) {

    enemy.dead = true; enemy.deathTimer = DEATH_DUR;

    if (!enemy.rewardClaimed) {
      enemy.rewardClaimed = true;
      state.stones += enemy.reward || 0;
      document.getElementById('battle-stones').textContent = state.stones;
      spawnFloater(ep.x, enemyHeadY(enemy) - 22, `+${enemy.reward || 0} ◆`, '#ffe394', 14, true);
    }

    AudioEngine.playEnemyDefeat();

    spawnBurst(ep.x, ep.y - 20, '#ff7382', 18);

    spawnBurst(ep.x, ep.y - 24, '#8ef2cb', 12);

    spawnDustPuffs(ep.x, ep.y, 7);

    spawnInkPetals(ep.x, ep.y - 22, 14, 0.58);

    if (enemy.role === 'boss' || enemy.role === 'elite') {

      impactFrame = 0.08;

      noirVignette = 0.72;

    }

    auraRings.push({ x: ep.x, y: ep.y - 16, r: 8, maxR: 42, color: '#e63946', life: 1.0 });

  }

}


function enemyAttackHero(enemy) {
  if (enemy.dead || !state.battleActive || (enemy.attackT || 999) < ENEMY_ATTACK_DUR) return;
  enemy.attackT = 0;
  enemy.attackAnim = 1.0;
  enemy.lunge = 0;
  if (enemy.behavior === 'ranged') {
    // Ranged mobs shoot from behind the melee line: a visible projectile
    // flies to the hero and damage lands when it arrives.
    const from = getEnemyPos(enemy), to = getHeroPos();
    projectiles.push({ x0: from.x - 18, y0: from.y - 62 * (enemy.size || 1),
      x1: to.x + 14, y1: to.y - 58, t: 0, dur: BALANCE.rangedProjectileSec });
    scheduleHit(BALANCE.rangedProjectileSec, () => resolveEnemyAttack(enemy));
  } else {
    scheduleHit(ENEMY_ATTACK_HIT_AT, () => resolveEnemyAttack(enemy));
  }
}

function resolveEnemyAttack(enemy) {

  if (enemy.dead || !state.battleActive) return;

  if (enemy.behavior !== 'ranged') enemy.lunge = 1.0;

  const hpPos = getHeroPos();

  // Expressive Dodge/Evade chance scales naturally with Attack Speed (aspd)

  const dodgeChance = state.stats.evade; // actual %, complement-product capped by construction

  if (Math.random() * 100 < dodgeChance) {

    heroDodge = 1.0;

    for (let i = 0; i < 3; i++) {

      afterimages.push({ x: hpPos.x - i * 11, y: hpPos.y, life: 0.72 - i * 0.16 });

    }

    for (let i = 0; i < 4; i++) {

      windStreaks.push({ x: hpPos.x + 18, y: hpPos.y - 10 - i * 9, len: 28 + Math.random() * 20, vx: -155 - Math.random() * 50, life: 0.9 });

    }

    spawnDustPuffs(hpPos.x, hpPos.y, 4);

    spawnFloater(hpPos.x - 8, hpPos.y - 84, T().dodgeWord, '#8ef2cb', 15, true);

    AudioEngine.playDodge();

    if (state.stats.evade >= 25 && !enemy.dead) {

      const counterDmg = Math.max(1, Math.round(state.stats.atk * 0.8));

      spawnFloater(hpPos.x + 12, hpPos.y - 100, T().counterWord, '#ffe07d', 13, true);

      dealDamageToEnemy(enemy, counterDmg, false, 0, state.stats.ls / 100, false);

      renderBattleStats(); checkBattleEnd();

    }

    return;

  }

  enemy.attackCount = (enemy.attackCount || 0) + 1;
  // Enemies crit too: normal 8%, elite 18%, boss 15% (swift +5%p),
  // for 1.6x damage, shown as an emphasized crit number over the hero.
  const enemyCrit = Math.random() < (enemy.critChance ??
    (BALANCE.enemyCritChance[enemy.role] || BALANCE.enemyCritChance.normal));
  let behaviorMult = enemyCrit ? BALANCE.enemyCritMult : 1;
  if (enemy.behavior === 'burst' && enemy.attackCount % 3 === 0) behaviorMult = 1.8;
  if (enemy.behavior === 'enrage' && enemy.hp <= enemy.maxHp * 0.35) behaviorMult *= 1.45;
  behaviorMult *= battleEnrageMult();
  const effectiveAtk = enemy.atk * behaviorMult;

  const rawEnemyAtk = Math.max(1, Math.round(effectiveAtk));

  // Defense is a pre-shield, not damage reduction: the shield pool
  // (stats.def = capacity, regenerating) absorbs first, HP takes rest.
  let rem = rawEnemyAtk;
  let totalBlocked = 0;

  if (state.shield > 0) {

    const abs = Math.min(state.shield, rem);

    state.shield -= abs; rem -= abs; totalBlocked += abs; pulseStat(['shd']);

    auraRings.push({ x: hpPos.x, y: hpPos.y - 20, r: 12, maxR: 32, color: '#ebd45c', life: 0.9 });

    spawnFloater(hpPos.x + 16, hpPos.y - 66,
      enemyCrit ? `★${T().critWord} ${T().blockWord} -${abs}` : `${T().blockWord} -${abs}`,
      enemyCrit ? '#ffe14d' : '#ebd45c', enemyCrit ? 16 : 12.5, enemyCrit, enemyCrit ? 'crit' : '');

  }

  if (state.stats.def >= 40 && totalBlocked > 0 && !enemy.dead) {

    const refDmg = Math.max(1, Math.round(totalBlocked * 0.25));

    dealDamageToEnemy(enemy, refDmg, false, 0, 0, false);

  }

  if (rem > 0) {

    state.hp = Math.max(0, state.hp - rem);

    heroHurt = 1.0;

    const isHeavy = enemy.role === 'boss' || enemy.behavior === 'heavy';

    hitShake = Math.min(11, hitShake + (enemyCrit ? 8.5 : isHeavy ? 6.5 : 3.8));

    shakeDirX = -1; shakeDirY = 0.25;

    if (enemyCrit || isHeavy) {
      hitStop = enemyCrit ? 0.06 : 0.04;
      noirVignette = Math.min(0.72, noirVignette + (enemyCrit ? 0.55 : 0.42));
    }

    impactBursts.push({ x: hpPos.x + 4, y: hpPos.y - 24, r: enemyCrit ? 24 : isHeavy ? 17 : 11,
                        color: enemyCrit ? '#ffe14d' : '#ff8a96', tint: '#ff4252',
                        rays: enemyCrit ? 10 : 6, life: 0.9 });

    spawnFloater(hpPos.x + (Math.random() * 14 - 7), hpPos.y - 84,
      enemyCrit ? `★${T().critWord} -${rem}!` : `-${rem}`,
      enemyCrit ? '#ff4757' : '#ff7b8a', enemyCrit ? 25 : 16,
      enemyCrit, enemyCrit ? 'crit' : 'dmg');

    AudioEngine.playThud();

  }

  if (state.stats.thorns > 0 && !enemy.dead) dealDamageToEnemy(enemy, state.stats.thorns, false, 0, 0, false);

  if (!enemy.dead && rem > 0 && (state.heroCleanseTimer || 0) <= 0) {
    if (enemy.behavior === 'venom') {
      // Poison stacks: every venom hit adds stacks, tick damage equals
      // current stacks, so leaving venom mobs alive melts the hero.
      state.heroPoison = Math.min(24, (state.heroPoison || 0) + 3);
      spawnFloater(hpPos.x + 20, hpPos.y - 104, `☠ 독 +3 (${state.heroPoison})`, '#b6f09c', 13, true);
    }
    if (enemy.behavior === 'heavy') { state.heroBreakTimer = 4; state.shield = Math.floor(state.shield / 2); }
    if (enemy.behavior === 'drain') {
      const drained = Math.min(enemy.maxHp - enemy.hp, Math.max(2, Math.round(rem * 0.6)));
      enemy.hp += drained;
      if (drained > 0) spawnFloater(getEnemyPos(enemy).x + 18, enemyHeadY(enemy) + 18,
        `♥ +${Math.round(drained)}`, '#5df0a0', 14, true, 'heal');
    }
    if (enemy.behavior === 'siphon') { state.ki = Math.max(0, state.ki - 7); spawnFloater(hpPos.x + 20, hpPos.y - 104, '키 -7', '#c9a7ff', 12, true); }
    if (enemy.behavior === 'curse') { state.heroCurseTimer = 4; state.heroWeakenTimer = 4; }
  }

  renderBattleStats(); checkBattleEnd();

}


function checkBattleEnd() {

  if (!state.battleActive || state.waveCleared) return;

  if (state.hp <= 0) {

    state.battleActive = false; AudioEngine.playDefeat();

    setTimeout(() => showEndScreen(false), 650); return;

  }

  if (getAliveEnemies().length === 0 && remainingMobs() === 0) {

    state.waveCleared = true; state.battleActive = false;

    const enc = encounterFor();

    state.stones += enc.stones;

    document.getElementById('battle-stones').textContent = state.stones;

    const healFrac = enc.type === 'rest' ? 0.2 : (hasRelic('moss') ? 0.1 : 0.03);
    state.hp = Math.min(state.stats.maxHp, state.hp + Math.round(state.stats.maxHp * healFrac));


    const toast = document.getElementById('wave-toast');

    toast.textContent = enc.type === 'boss' ? T().bossWin : T().waveWin(enc.stones);

    toast.classList.add('show');

    const defeated = currentMode() === 'scenario' ? state.enemies.find(e => T().bossLore[e.kind]) : null;

    if (defeated) showLoreQuote(T().enemies[defeated.kind], T().bossLore[defeated.kind].defeat, 2400);

    AudioEngine.playVictory();


    setTimeout(() => {

      toast.classList.remove('show');

      if (isFinalStage()) showEndScreen(true);

      else enterPrepPhase();

    }, defeated ? 1750 : 1050);

  }

}


function battleEnrageMult() {
  const over = (state.battleTime || 0) - (currentAbyssRule().enrageStartSec || BALANCE.enrageStartSec);
  if (over <= 0) return 1;
  return 1 + Math.min(BALANCE.enrageCap, over * BALANCE.enragePerSec);
}

function renderPauseBtn() {
  const btn = document.getElementById('btn-pause');
  if (btn) btn.textContent = state && state.paused ? T().resumeBtn : T().pauseBtn;
  const ov = document.getElementById('pause-overlay');
  if (ov) { ov.textContent = T().pausedText; ov.style.display = state && state.paused ? 'flex' : 'none'; }
}
function togglePause() {
  if (!state || state.phase !== 'battle' || !state.battleActive) return;
  state.paused = !state.paused;
  renderPauseBtn(); renderHand();
}

function battleLoop(ts) {

  if (state.phase !== 'battle') return;
  if (state.paused) {
    // Frozen: enemies, timers, ki regen and effects all stop; only the
    // static scene redraws so the pause overlay sits on a live frame.
    lastTime = ts;
    drawBattleCanvas();
    animFrameId = requestAnimationFrame(battleLoop);
    return;
  }

  if (document.hidden) { lastTime = ts; animFrameId = requestAnimationFrame(battleLoop); return; }

  const rawDt = Math.min(0.05, Math.max(0, (ts - lastTime) / 1000));

  lastTime = ts;


  if (hitStop > 0) {

    hitStop = Math.max(0, hitStop - rawDt);

  } else {

    const dt = rawDt * battleSpeed;

    if (state.battleActive && !state.waveCleared) {

      updatePendingHits(dt);

      state.battleTime = (state.battleTime || 0) + dt;
      if (!state.enrageWarned && state.battleTime > (currentAbyssRule().enrageStartSec || BALANCE.enrageStartSec)) {
        state.enrageWarned = true;
        showToast(T().enrageWarn, 2200);
      }

      if ((state.heroBreakTimer || 0) <= 0 && state.shield < state.stats.def)
        state.shield = Math.min(state.stats.def, state.shield + state.stats.def * 0.08 * dt);
      const prevFloor = Math.floor(state.ki);

      state.ki = Math.min(state.maxKi, state.ki + state.kiRegen * (hasRelic('lantern') ? 1.28 : 1.0) * dt);

      if (Math.floor(state.ki) !== prevFloor) renderHand();


      // Wave clock: next wave arrives on time even if this one lives.
      // Clearing everything early pulls it in after a short breather.
      if (state.waves && state.waves.length) {
        state.nextWaveTimer = (state.nextWaveTimer || 0) - dt;
        if (getAliveEnemies().length === 0 && !(state.waveQueue || []).length)
          state.nextWaveTimer = Math.min(state.nextWaveTimer, BALANCE.waveBreatherSec);
        if (state.nextWaveTimer <= 0) startNextWave();
      }
      state.spawnTimer = (state.spawnTimer || 0) + dt;
      if (state.waveQueue && state.waveQueue.length &&
          getAliveEnemies().length < BALANCE.waveAliveCap &&
          state.spawnTimer >= BALANCE.waveSpawnGapSec) {
        state.spawnTimer = 0;
        if (spawnNextEnemies(1)) renderBattleStats();
      }
      state.waveHudTimer = (state.waveHudTimer || 0) + dt;
      if (state.waveHudTimer >= 0.25) { state.waveHudTimer = 0; renderWaveHud(); }

      state.heroCleanseTimer = Math.max(0, (state.heroCleanseTimer || 0) - dt);
      state.heroCurseTimer = Math.max(0, (state.heroCurseTimer || 0) - dt);
      state.heroWeakenTimer = Math.max(0, (state.heroWeakenTimer || 0) - dt);
      state.heroBreakTimer = Math.max(0, (state.heroBreakTimer || 0) - dt);
      state.heroAtkTimer += state.stats.aspd * (state.heroCurseTimer > 0 ? 0.72 : 1) * dt;

      if (state.heroAtkTimer >= 1.0) {

        state.heroAtkTimer -= 1.0;

        const target = getAliveEnemies()[0];

        if (target) {

          state.heroAtkCount = (state.heroAtkCount || 0) + 1;

          const pierce = state.stats.atk >= 30 && state.heroAtkCount % 3 === 0;

          const critActual = hasRelic('feather') ? 100 * (1 - (1 - state.stats.crit / 100) * 0.92) : state.stats.crit;
          const isCrit = Math.random() * 100 < critActual;

          const rawAtk = state.stats.atk * (currentAbyssRule().heroAtkMult || 1) *
            ((state.heroWeakenTimer || 0) > 0 ? 0.75 : 1) * (pierce ? 1.4 : 1.0) * (isCrit ? (1 + state.stats.critDmg / 100) : 1.0);

          const effTargetDef = pierce ? 0 : target.def * (1 - Math.min(100, state.stats.pierce) / 100);
          const finalDmg = Math.max(1, Math.round(rawAtk - effTargetDef));

          startHeroAttack(() => {
            const aliveNow = getAliveEnemies();
            const liveTarget = !target.dead ? target : aliveNow[0];
            if (liveTarget) {
              // Basic attack hits one enemy only. Clearing packs is the
              // job of strategy cards (aoe/back), not the auto-attack.
              dealDamageToEnemy(liveTarget, finalDmg, isCrit, 0, state.stats.ls / 100, pierce);
            }
            renderBattleStats(); checkBattleEnd();
          }, { crit: isCrit });

        }

      }


      let anyMarching = false;

      const heroAnchorX = bW * 0.36;

      getAliveEnemies().forEach((e, idx) => {

        if ((e.freezeTimer || 0) > 0) {
          e.freezeTimer = Math.max(0, e.freezeTimer - dt);
          e.marching = false; e.vel = 0;
          return;
        }
        const lane = idx % 3;
        e.laneY = (e.laneY || 0) + ([-24, 0, 18][lane] - (e.laneY || 0)) * Math.min(1, dt * 3);
        const dynamicOffset = (e.kind === 'boss' ? 92 : 64) + Math.floor(idx / 3) * 44 +
          (e.behavior === 'ranged' ? BALANCE.rangedStopBonus : 0);

        const tx = Math.min(bW - 56, heroAnchorX + dynamicOffset);

        const dist = tx - e.xPos;
        const attacking = (e.attackT || 999) < ENEMY_ATTACK_DUR;
        // Ease in/out instead of sliding at one constant speed.
        const desiredVel = attacking || Math.abs(dist) <= 1 ? 0
          : Math.sign(dist) * Math.min(e.marchSpeed, Math.max(34, Math.abs(dist) * 3.2));
        const accel = desiredVel === 0 ? 620 : 430;
        e.vel = (e.vel || 0) + Math.max(-accel * dt, Math.min(accel * dt, desiredVel - (e.vel || 0)));
        const prevX = e.xPos;
        e.xPos += e.vel * dt;
        if ((dist < 0 && e.xPos < tx) || (dist > 0 && e.xPos > tx)) { e.xPos = tx; e.vel = 0; }
        const moved = Math.abs(e.xPos - prevX);
        e.marching = moved > 0.08 || Math.abs(e.vel) > 12;
        if (e.marching) {
          anyMarching = true;
          e.gaitPhase = (e.gaitPhase || 0) + moved / Math.max(18, 30 * (e.size || 1)) * Math.PI;
          const step = Math.floor(e.gaitPhase / Math.PI);
          if (step !== e.stepMark) {
            e.stepMark = step;
            if (e.motion !== 'hover' && e.motion !== 'float') {
              const ep = getEnemyPos(e);
              spawnDustPuffs(ep.x + (step % 2 ? 8 : -8), ep.y, 1);
            }
          }
        }
        // Every enemy that has arrived attacks: stacked waves mean
        // simultaneous hits, not a polite queue.
        if (!e.marching && Math.abs(dist) <= 2 && !attacking) {
          e.atkTimer += e.aspd * dt;
          if (e.atkTimer >= 1.0) { e.atkTimer -= 1.0; enemyAttackHero(e); }
        }

      });

      scrollSpeed = anyMarching ? 68 : 6;


      state.burnTickTimer += dt;

      if (state.burnTickTimer >= 1.0) {

        state.burnTickTimer -= 1.0;

        const bm = hasRelic('ember') ? 1.5 : 1.0;

        if (state.heroPoison > 0) {
          state.hp = Math.max(0, state.hp - state.heroPoison);
          spawnFloater(getHeroPos().x, getHeroPos().y - 84, `☠-${state.heroPoison}`, '#b6f09c', 15, false, 'dmg');
          state.heroPoison = Math.max(0, state.heroPoison - 1);
        }

        getAliveEnemies().forEach(e => {

          if (e.behavior === 'regen' && e.hp > 0 && e.hp < e.maxHp) {
            const regen = Math.min(e.maxHp - e.hp, Math.max(2, Math.round(e.maxHp * 0.015)));
            e.hp += regen;
            spawnFloater(getEnemyPos(e).x + 18, enemyHeadY(e) + 18, `♥ +${Math.round(regen)}`, '#5df0a0', 13, true, 'heal');
          }

          if (e.poison > 0) {
            const pd = Math.max(1, Math.round(e.poison));
            e.hp = Math.max(0, e.hp - pd);
            spawnFloater(getEnemyPos(e).x + 14, enemyHeadY(e), `☠-${pd}`, '#b6f09c', 13, false, 'dmg');
            e.poison = Math.max(0, e.poison - 1);
            if (e.hp <= 0) { e.dead = true; e.deathTimer = DEATH_DUR; if (!e.rewardClaimed) { e.rewardClaimed = true; state.stones += e.reward || 0; } AudioEngine.playEnemyDefeat(); }
          }

          if (e.burn > 0) {

            const bd = Math.max(1, Math.round(e.burn * bm));

            e.hp = Math.max(0, e.hp - bd);

            const ep = getEnemyPos(e);

            spawnFloater(ep.x, enemyHeadY(e), `🔥-${bd}`, '#ff944d', 16, false, 'dmg');

            if (e.hp <= 0) { e.dead = true; e.deathTimer = DEATH_DUR; if (!e.rewardClaimed) { e.rewardClaimed = true; state.stones += e.reward || 0; } AudioEngine.playEnemyDefeat(); spawnBurst(ep.x, ep.y - 20, '#ff944d', 16); }

          }

        });

        renderBattleStats(); checkBattleEnd();

      }

    }


    state.heroAnim += rawDt;

    worldScroll += (state.waveCleared ? 145 : scrollSpeed) * rawDt * battleSpeed;

    heroAttack.t += rawDt * battleSpeed;
    heroLunge = heroAttack.t < heroAttack.dur ? 1 - heroAttack.t / heroAttack.dur : 0;

    heroHurt = Math.max(0, heroHurt - rawDt * 4.2);

    heroDodge = Math.max(0, heroDodge - rawDt * 3.8);

    heroCritPose = Math.max(0, heroCritPose - rawDt * 3.4);

    hitShake = Math.max(0, hitShake - rawDt * 24);

    noirVignette = Math.max(0, noirVignette - rawDt * 2.1);

    impactFrame = Math.max(0, impactFrame - rawDt);

    if (biomeFade < 1) biomeFade = Math.min(1, biomeFade + rawDt * 1.4);

    state.enemies.forEach(e => {

      e.lunge = Math.max(0, e.lunge - rawDt * 4.8);

      e.hurt = Math.max(0, e.hurt - rawDt * 4.2);
      e.attackT = Math.min(999, (e.attackT || 999) + rawDt * battleSpeed);
      e.attackAnim = e.attackT < ENEMY_ATTACK_DUR ? 1 - e.attackT / ENEMY_ATTACK_DUR : 0;
      if (e.dead) e.deathTimer = Math.max(0, (e.deathTimer || 0) - rawDt);
      e.animTime = (e.animTime || 0) + rawDt * (e.marching ? 1.55 : 1.0);

      e.knockback *= Math.pow(0.002, rawDt); if (e.knockback < 0.25) e.knockback = 0;

    });

    updateEffects(rawDt);

  }


  renderKi();


  drawBattleCanvas();

  animFrameId = requestAnimationFrame(battleLoop);

}


/* ================= ORIGINAL EASTERN SPIRIT-LANTERN CANVAS ART ================= */

const battleCanvas = document.getElementById('battle-canvas');

const bCtx = battleCanvas.getContext('2d');

let bW = 800, bH = 380;


function resizeBattleCanvas() {

  const wrap = document.getElementById('battle-stage-wrap');

  if (!wrap) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  bW = Math.max(300, wrap.clientWidth); bH = Math.max(200, wrap.clientHeight);

  battleCanvas.width = Math.floor(bW * dpr); battleCanvas.height = Math.floor(bH * dpr);

  bCtx.setTransform(dpr, 0, 0, dpr, 0, 0); bCtx.imageSmoothingEnabled = true;

}


function getHeroPos() {
  const off = heroAttackOffset();
  return { x: bW * 0.36 + off.x - heroDodge * 24, y: bH * 0.885 + off.y };
}

function getEnemyPos(e) {

  const atkT = e.attackT || 999;
  let atkOff = 0;
  if (atkT < 0.22) atkOff = 16 * easeOutCubic(atkT / 0.22);                    // windup: pull back
  else if (atkT < ENEMY_ATTACK_HIT_AT) atkOff = 16 - 58 * easeOutCubic((atkT - 0.22) / (ENEMY_ATTACK_HIT_AT - 0.22)); // strike in
  else if (atkT < 0.48) atkOff = -42 + 14 * easeInOut((atkT - ENEMY_ATTACK_HIT_AT) / 0.14); // follow-through
  else if (atkT < ENEMY_ATTACK_DUR) atkOff = -28 * (1 - easeInOut((atkT - 0.48) / (ENEMY_ATTACK_DUR - 0.48))); // recover
  const rawX = (typeof e.xPos === 'number' ? e.xPos : bW * 0.52) + Math.min(14, e.knockback || 0) +
    (e.behavior === 'ranged' ? Math.max(0, atkOff) * 0.4 : atkOff);

  return { x: Math.max(bW * 0.41, Math.min(bW + 60, rawX)), y: bH * 0.885 + (e.laneY || 0) };

}

function spawnFloater(x, y, text, color, size = 13, pop = false, kind = '') {
  // kind: 'crit' | 'heal' | 'dmg' — crits/heals live longer and pop harder
  // so they read above the character instead of blending into the sprite.
  const life = kind === 'crit' ? 1.35 : kind === 'heal' ? 1.2 : 1.0;
  floaters.push({ x, y, text, color, size, life, maxLife: life,
                  vy: kind === 'crit' ? -64 : pop ? -56 : -46, pop: pop || !!kind, kind });
}
function enemyHeadY(enemy) {
  const ep = getEnemyPos(enemy);
  const lift = enemy.role === 'boss' ? 158 : enemy.role === 'elite' ? 124 : 96;
  return ep.y - lift * (enemy.size || 1);
}

function spawnBurst(x, y, color, count = 10) {
  // Layered hit particles: fast elongated sparks, slower glowing motes and
  // a few heavy chips. One burst therefore has foreground/background depth
  // instead of reading as a flat ring of identical dots.
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const kind = i % 5 === 0 ? 'chip' : i % 3 === 0 ? 'mote' : 'spark';
    const spd = kind === 'spark' ? 105 + Math.random() * 190
      : kind === 'chip' ? 55 + Math.random() * 95 : 28 + Math.random() * 72;
    particles.push({
      x, y, kind,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - (kind === 'mote' ? 34 : 18),
      r: kind === 'chip' ? 2.4 + Math.random() * 2.8 : 1.2 + Math.random() * 2.4,
      color, rot: a, vrot: (Math.random() - 0.5) * 11,
      life: kind === 'mote' ? 0.8 + Math.random() * 0.55 : 0.45 + Math.random() * 0.42
    });
  }
}

function spawnInkPetals(x, y, count = 6, crimsonBias = 0.45) {

  for (let i = 0; i < count; i++) {

    const a = -Math.PI * 0.8 + Math.random() * Math.PI * 1.4;

    const spd = 48 + Math.random() * 140;

    const isCrimson = Math.random() < crimsonBias;

    inkPetals.push({

      x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 24,

      rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 8,

      r: isCrimson ? (3 + Math.random() * 3.5) : (2 + Math.random() * 2.8),

      crimson: isCrimson, life: 0.75 + Math.random() * 0.45

    });

  }

}

function healHero(amt) {

  if (amt <= 0) return;

  const missing = Math.max(0, state.stats.maxHp - state.hp);

  const healed = Math.min(missing, amt);

  state.hp += healed;

  const over = amt - healed;

  if (over > 0 && state.stats.maxHp >= 220) {

    state.shield += over;

    pulseStat(['shd']);

  }

}

function spawnDustPuffs(x, y, count = 4) {

  for (let i = 0; i < count; i++) {

    dustPuffs.push({ x: x + (Math.random() * 20 - 10), y: y - 2, vx: (Math.random() * 55 - 20), vy: -12 - Math.random() * 22, r: 2.8 + Math.random() * 3.5, life: 0.75 + Math.random() * 0.25 });

  }

}

function updateEffects(dt) {

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i]; pr.t += dt;
    if (pr.t >= pr.dur) projectiles.splice(i, 1);
  }

  for (let i = floaters.length - 1; i >= 0; i--) { const f = floaters[i]; f.y += f.vy * dt; f.vy *= 0.93; f.life -= dt * 1.15; if (f.life <= 0) floaters.splice(i, 1); }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += (p.kind === 'mote' ? -22 : p.kind === 'chip' ? 285 : 150) * dt;
    const drag = Math.pow(p.kind === 'spark' ? 0.035 : 0.22, dt);
    p.vx *= drag; if (p.kind === 'spark') p.vy *= Math.pow(0.18, dt);
    p.rot = (p.rot || 0) + (p.vrot || 0) * dt;
    p.life -= dt * 1.35;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = slashArcs.length - 1; i >= 0; i--) { slashArcs[i].life -= dt * 4.4; if (slashArcs[i].life <= 0) slashArcs.splice(i, 1); }

  for (let i = impactBursts.length - 1; i >= 0; i--) { impactBursts[i].life -= dt * 5.2; if (impactBursts[i].life <= 0) impactBursts.splice(i, 1); }

  for (let i = auraRings.length - 1; i >= 0; i--) { const a = auraRings[i]; a.life -= dt * 2.4; a.r += (a.maxR - a.r) * dt * 6.5; if (a.life <= 0) auraRings.splice(i, 1); }

  for (let i = windStreaks.length - 1; i >= 0; i--) { const w = windStreaks[i]; w.x += w.vx * dt; w.life -= dt * 3.6; if (w.life <= 0) windStreaks.splice(i, 1); }

  for (let i = afterimages.length - 1; i >= 0; i--) { afterimages[i].life -= dt * 3.2; if (afterimages[i].life <= 0) afterimages.splice(i, 1); }

  for (let i = speedLines.length - 1; i >= 0; i--) { speedLines[i].life -= dt * 4.5; if (speedLines[i].life <= 0) speedLines.splice(i, 1); }

  for (let i = dustPuffs.length - 1; i >= 0; i--) { const d = dustPuffs[i]; d.x += d.vx * dt; d.y += d.vy * dt; d.r += dt * 7; d.life -= dt * 2.1; if (d.life <= 0) dustPuffs.splice(i, 1); }

  for (let i = inkPetals.length - 1; i >= 0; i--) {

    const p = inkPetals[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.vx *= 0.98;

    p.rot += p.vrot * dt; p.life -= dt * 1.15;

    if (p.life <= 0) inkPetals.splice(i, 1);

  }

}




/* ================= ILLUSTRATED ART PRELOADER (EXTERNAL WEBP) ================= */

const ART = {};
const ART_READY = {};
const SIL = {};

function makeSilhouetteCanvas(img, tintColor) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || img.width;
  c.height = img.naturalHeight || img.height;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = tintColor;
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-over';
  return c;
}

function ensureArt(key) {
  if (!key || ART[key]) return;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    ART_READY[key] = true;
    // Lazily-loaded boss art also gets a silhouette for rim light / hit flash.
    if (!SIL[key + 'White']) SIL[key + 'White'] = makeSilhouetteCanvas(img, '#fff3dc');
  };
  img.src = ART_PATHS[key];
  ART[key] = img;
}

const ART_PRELOAD_PROMISE = Promise.all(
  Object.keys(ART_PATHS).filter(k => !/^boss\d\d$/.test(k)).map(k => new Promise(resolve => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      ART_READY[k] = true;
      if (k === 'hero') {
        SIL.heroWhite = makeSilhouetteCanvas(img, '#ffffff');
        SIL.heroHurt = makeSilhouetteCanvas(img, '#ff7d88');
        SIL.heroDodge = makeSilhouetteCanvas(img, '#8ef2cb');
      } else if (k === 'boss') {
        SIL.bossWhite = makeSilhouetteCanvas(img, '#fff3dc');
      } else if (k === 'moth') {
        SIL.mothWhite = makeSilhouetteCanvas(img, '#fff8ea');
      } else if (k === 'imp') {
        SIL.impWhite = makeSilhouetteCanvas(img, '#fff3dc');
      } else if (k === 'bell') {
        SIL.bellWhite = makeSilhouetteCanvas(img, '#fff3dc');
      } else if (k.startsWith('mob_')) {
        SIL[k + 'White'] = makeSilhouetteCanvas(img, '#fff3dc');
      }
      resolve();
    };
    img.onerror = () => resolve(); // graceful fallback if missing
    img.src = ART_PATHS[k];
    ART[k] = img;
  }))
);

let bgHue = 0, bgTint = null;
function drawIllustratedBg(ctx, w, h, t, biome, ws) {

  const key = 'bg' + biome;

  if (!ART_READY[key]) return false;

  const img = ART[key];

  const iw = img.naturalWidth || 1024, ih = img.naturalHeight || 576;

  // Cover-scale cleanly so the dirt/stone path stays aligned near the bottom edge

  const scale = Math.max(w / iw, h / ih);

  const dw = iw * scale;

  const dh = ih * scale;

  const dy = h - dh; // Anchor bottom to align ground path reliably

  // Seamless mirrored horizontal parallax pan

  const rawOff = (ws * 0.28) % (dw * 2);

  const startX = -rawOff;

  for (let idx = -1; idx <= 3; idx++) {

    const tx = startX + idx * dw;

    if (tx + dw < -4 || tx > w + 4) continue;

    const flipped = Math.abs(idx) % 2 === 1;

    ctx.save();
    if (bgHue) ctx.filter = `hue-rotate(${bgHue}deg) saturate(1.12)`;

    if (flipped) {

      ctx.translate(tx + dw, dy);

      ctx.scale(-1, 1);

      ctx.drawImage(img, 0, 0, dw, dh);

    } else {

      ctx.drawImage(img, tx, dy, dw, dh);

    }

    ctx.restore();

  }

  // Gentle atmospheric ambient motes & subtle bottom vignette for crisp foreground contrast

  const vg = ctx.createLinearGradient(0, h * 0.72, 0, h);

  vg.addColorStop(0, 'rgba(8,12,18,0)');

  vg.addColorStop(1, 'rgba(8,12,18,0.42)');

  ctx.fillStyle = vg;

  ctx.fillRect(0, h * 0.72, w, h * 0.28);


  if (bgTint) { ctx.fillStyle = bgTint; ctx.fillRect(0, 0, w, h); }

  const moteCol = biome === 0 ? 'rgba(180,255,220,0.52)' : biome === 1 ? 'rgba(255,222,150,0.52)' : 'rgba(255,214,140,0.56)';

  for (let i = 0; i < 11; i++) {

    const px = (i * 97 + t * (10 + (i % 3) * 4)) % w;

    const py = h * 0.2 + ((i * 53 + Math.sin(t * 1.1 + i) * 14) % (h * 0.56));

    ctx.fillStyle = moteCol;

    ctx.beginPath(); ctx.arc(px, py, 1.5 + (i % 2) * 0.8, 0, Math.PI * 2); ctx.fill();

  }

  return true;

}


function drawBiomeBg(ctx, w, h, t, stageIdx) {

  const pal = stageBg(state ? currentMode() : 'scenario', stageIdx);
  bgHue = pal.hue; bgTint = pal.tint;
  const biome = pal.biome;

  if (biome !== lastBiome) { prevBiome = lastBiome; lastBiome = biome; biomeFade = 0; }

  const ws = typeof worldScroll === 'number' ? worldScroll : t * 18;

  if (biomeFade < 1 && ART_READY['bg' + prevBiome]) {

    drawIllustratedBg(ctx, w, h, t, prevBiome, ws);

    ctx.save(); ctx.globalAlpha = biomeFade;

    const ok = drawIllustratedBg(ctx, w, h, t, biome, ws);

    ctx.restore();

    if (ok) return;

  }

  if (drawIllustratedBg(ctx, w, h, t, biome, ws)) return;

  const floorY = Math.round(h * 0.86);


  if (biome === 0) {

    const g = ctx.createLinearGradient(0, 0, 0, floorY);

    g.addColorStop(0, '#78c7ad'); g.addColorStop(0.55, '#b6e6d3'); g.addColorStop(1, '#dcf3ea');

    ctx.fillStyle = g; ctx.fillRect(0, 0, w, floorY);


    const px = w * 0.52, peakH = floorY * 0.88;

    ctx.fillStyle = '#4f8572';

    ctx.beginPath(); ctx.moveTo(px - w * 0.36, floorY); ctx.lineTo(px, floorY - peakH); ctx.lineTo(px + w * 0.36, floorY); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#f2faf6';

    ctx.beginPath(); ctx.moveTo(px - w * 0.14, floorY - peakH * 0.62); ctx.lineTo(px, floorY - peakH); ctx.lineTo(px + w * 0.13, floorY - peakH * 0.64); ctx.closePath(); ctx.fill();


    ctx.fillStyle = '#6ba68e';

    ctx.beginPath(); ctx.moveTo(0, floorY);

    for (let x = 0; x <= w + 24; x += 24) ctx.lineTo(x, floorY - (56 + Math.sin((x + ws * 0.3) * 0.012) * 28));

    ctx.lineTo(w, floorY); ctx.fill();


    const wrapW = w + 180;

    for (let i = 0; i < 12; i++) {

      const cx = (((i * 110 - ws * 0.8) % wrapW) + wrapW) % wrapW - 90;

      const r = 34 + (i % 3) * 16;

      ctx.fillStyle = i % 2 === 0 ? '#2f624d' : '#244d3c';

      ctx.beginPath(); ctx.arc(cx, floorY - r * 0.55, r, Math.PI, 0, false); ctx.lineTo(cx + r, floorY); ctx.lineTo(cx - r, floorY); ctx.closePath(); ctx.fill();

    }

    const fg = ctx.createLinearGradient(0, floorY - 70, 0, floorY);

    fg.addColorStop(0, 'rgba(225,248,238,0)'); fg.addColorStop(1, 'rgba(225,248,238,0.36)');

    ctx.fillStyle = fg; ctx.fillRect(0, floorY - 70, w, 70);

  } else if (biome === 1) {

    const g = ctx.createLinearGradient(0, 0, 0, floorY);

    g.addColorStop(0, '#eba47c'); g.addColorStop(0.55, '#f6cca8'); g.addColorStop(1, '#fce6cc');

    ctx.fillStyle = g; ctx.fillRect(0, 0, w, floorY);


    const sg = ctx.createRadialGradient(w * 0.5, floorY * 0.38, 12, w * 0.5, floorY * 0.38, Math.min(w, h) * 0.35);

    sg.addColorStop(0, 'rgba(255,248,224,0.8)'); sg.addColorStop(1, 'rgba(255,240,200,0)');

    ctx.fillStyle = sg; ctx.fillRect(0, 0, w, floorY);


    ctx.fillStyle = '#da9a7a';

    ctx.beginPath(); ctx.moveTo(0, floorY);

    for (let x = 0; x <= w + 28; x += 28) ctx.lineTo(x, floorY - (58 + Math.abs(Math.sin((x + ws * 0.25) * 0.01)) * 66));

    ctx.lineTo(w, floorY); ctx.fill();


    // Hanging shrine lanterns

    for (let i = 0; i < 4; i++) {

      const lx = ((i * w * 0.28 + 80 - ws * 0.4) % (w + 120) + (w + 120)) % (w + 120) - 60;

      const ly = 56 + (i % 2) * 26 + Math.sin(t * 2 + i) * 4;

      ctx.strokeStyle = 'rgba(90,50,45,0.45)'; ctx.lineWidth = 1.5;

      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly); ctx.stroke();

      ctx.fillStyle = '#ffe082'; ctx.beginPath(); ctx.ellipse(lx, ly + 8, 8, 11, 0, 0, Math.PI * 2); ctx.fill();

    }


    const bx = w * 0.49;

    ctx.fillStyle = '#47383b'; ctx.beginPath(); ctx.roundRect(bx - 18, floorY - 56, 36, 56, 6); ctx.fill();

    ctx.fillStyle = '#695358'; ctx.beginPath(); ctx.roundRect(bx - 26, floorY - 64, 52, 10, 4); ctx.fill();

    const fg = ctx.createRadialGradient(bx, floorY - 78, 4, bx, floorY - 78, 40);

    fg.addColorStop(0, 'rgba(255,120,55,0.75)'); fg.addColorStop(1, 'rgba(255,120,55,0)');

    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(bx, floorY - 78, 40, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#f56a38';

    ctx.beginPath(); ctx.moveTo(bx - 11, floorY - 64); ctx.quadraticCurveTo(bx + Math.sin(t * 9) * 4, floorY - 102, bx + 11, floorY - 64); ctx.closePath(); ctx.fill();

  } else {

    const g = ctx.createLinearGradient(0, 0, 0, floorY);

    g.addColorStop(0, '#b5849c'); g.addColorStop(0.55, '#d9b1c1'); g.addColorStop(1, '#825d7a');

    ctx.fillStyle = g; ctx.fillRect(0, 0, w, floorY);


    ctx.fillStyle = '#704b69';

    ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(w * 0.22, floorY - 115); ctx.lineTo(w * 0.42, floorY - 58); ctx.lineTo(w * 0.68, floorY - 140); ctx.lineTo(w * 0.9, floorY - 78); ctx.lineTo(w, floorY - 110); ctx.lineTo(w, floorY); ctx.fill();


    ctx.strokeStyle = '#1f1526'; ctx.lineWidth = 14; ctx.lineCap = 'round';

    ctx.beginPath();

    ctx.moveTo(w * 0.14, floorY); ctx.quadraticCurveTo(w * 0.18, floorY - 80, w * 0.11, floorY - 150);

    ctx.moveTo(w * 0.85, floorY); ctx.quadraticCurveTo(w * 0.78, floorY - 90, w * 0.88, floorY - 170);

    ctx.stroke();


    for (let i = 0; i < 14; i++) {

      const px = (i * 89 + t * 14) % w;

      const py = floorY - 26 - ((i * 41 + Math.sin(t * 1.4 + i) * 16) % (floorY * 0.62));

      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,232,190,0.58)' : 'rgba(142,242,203,0.48)';

      ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();

    }

  }


  const gg = ctx.createLinearGradient(0, floorY, 0, h);

  gg.addColorStop(0, '#141b24'); gg.addColorStop(1, '#0b0f14');

  ctx.fillStyle = gg; ctx.fillRect(0, floorY, w, h - floorY);

  ctx.fillStyle = '#334252'; ctx.fillRect(0, floorY, w, 2);

  const stepOff = (ws * 1.35) % 48;

  ctx.fillStyle = 'rgba(255,255,255,0.05)';

  for (let x = -stepOff; x < w + 48; x += 48) { ctx.beginPath(); ctx.roundRect(x, floorY + 9, 18, 4, 2); ctx.fill(); }

}


/* ================= BATTLE SCENE DEPTH (procedural) =================
   VibeGamer-style focus pass: no new systems, one battle scene made deep.
   The dedicated stage painting stays the base; everything here is code-
   generated light/fog/particles/foreground silhouettes layered over it at
   several parallax speeds, tinted per stage so all 9 backgrounds gain
   depth without new image assets. Deterministic hashes keep the layout
   stable frame-to-frame (no flicker), time only moves it. */
const SCENE_PALETTES = [
  { ray: '190,255,220', fog: '205,245,225', mote: '170,255,215', leaf: '120,220,170', fore: '10,34,28' },
  { ray: '150,235,220', fog: '175,230,220', mote: '150,240,225', leaf: '105,205,190', fore: '8,32,36' },
  { ray: '170,225,255', fog: '195,232,255', mote: '175,228,255', leaf: '130,200,240', fore: '10,28,44' },
  { ray: '255,214,140', fog: '255,226,180', mote: '255,205,120', leaf: '240,170,90', fore: '42,24,12' },
  { ray: '255,160,105', fog: '255,190,150', mote: '255,150,95', leaf: '235,120,80', fore: '40,16,12' },
  { ray: '255,170,180', fog: '245,195,205', mote: '255,165,180', leaf: '230,125,150', fore: '38,14,24' },
  { ray: '190,205,255', fog: '200,215,255', mote: '200,220,255', leaf: '150,175,240', fore: '12,16,40' },
  { ray: '215,175,255', fog: '225,200,255', mote: '220,180,255', leaf: '185,140,240', fore: '26,12,42' },
  { ray: '255,150,150', fog: '245,180,180', mote: '255,140,140', leaf: '225,105,110', fore: '36,10,16' }
];
function sceneHash(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}
function wrapX(x, w) { return ((x % w) + w) % w; }

function drawSceneBackdrop(ctx, w, h, t, biome, ws) {
  const pal = SCENE_PALETTES[biome % SCENE_PALETTES.length];
  ctx.save();

  // God rays from an off-frame canopy light, slowly breathing. Screen
  // blending keeps them as light over the painting, never grey shapes.
  ctx.globalCompositeOperation = 'screen';
  const lightX = w * 0.74, lightY = -h * 0.18;
  for (let i = 0; i < 5; i++) {
    const sway = Math.sin(t * 0.22 + i * 1.7) * 0.035;
    const ang = 0.62 + i * 0.16 + sway;              // fan down-left
    const len = h * 1.55, spread = 0.045 + sceneHash(i + biome * 9) * 0.05;
    const pulse = 0.55 + 0.45 * Math.sin(t * 0.5 + i * 2.3);
    const grad = ctx.createLinearGradient(lightX, lightY,
      lightX - Math.sin(ang) * len, lightY + Math.cos(ang) * len);
    grad.addColorStop(0, `rgba(${pal.ray},${0.16 * pulse})`);
    grad.addColorStop(1, `rgba(${pal.ray},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(lightX, lightY);
    ctx.lineTo(lightX - Math.sin(ang - spread) * len, lightY + Math.cos(ang - spread) * len);
    ctx.lineTo(lightX - Math.sin(ang + spread) * len, lightY + Math.cos(ang + spread) * len);
    ctx.closePath(); ctx.fill();
  }

  // Warm pool where the light lands on the fighting ground: grounds the
  // characters in the scene instead of pasting them over it.
  const pool = ctx.createRadialGradient(w * 0.47, h * 0.90, 8, w * 0.47, h * 0.90, w * 0.42);
  pool.addColorStop(0, `rgba(${pal.ray},0.20)`);
  pool.addColorStop(0.65, `rgba(${pal.ray},0.07)`);
  pool.addColorStop(1, `rgba(${pal.ray},0)`);
  ctx.fillStyle = pool;
  ctx.save(); ctx.translate(w * 0.47, h * 0.90); ctx.scale(1, 0.30);
  ctx.beginPath(); ctx.arc(0, 0, w * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';

  // Three fog banks at different depths/speeds drifting through mid-ground.
  const fogLayers = [
    { y: 0.60, speed: 0.10, alpha: 0.10, rx: 0.34, ry: 0.075 },
    { y: 0.74, speed: 0.22, alpha: 0.13, rx: 0.42, ry: 0.09 },
    { y: 0.86, speed: 0.45, alpha: 0.16, rx: 0.50, ry: 0.10 }
  ];
  fogLayers.forEach((layer, li) => {
    for (let i = 0; i < 3; i++) {
      const span = w * 1.7;
      const fx = wrapX(sceneHash(li * 7 + i * 3 + biome) * span - ws * layer.speed - t * (4 + li * 3), span) - w * 0.35;
      const fy = h * layer.y + Math.sin(t * 0.35 + i * 2.1 + li) * h * 0.012;
      const fg = ctx.createRadialGradient(fx, fy, 4, fx, fy, w * layer.rx);
      fg.addColorStop(0, `rgba(${pal.fog},${layer.alpha})`);
      fg.addColorStop(1, `rgba(${pal.fog},0)`);
      ctx.fillStyle = fg;
      ctx.save(); ctx.translate(fx, fy); ctx.scale(1, layer.ry / layer.rx * (w / Math.max(1, h)) * 0.55);
      ctx.beginPath(); ctx.arc(0, 0, w * layer.rx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  });

  // Depth-sorted ambient spores / falling leaves. Near ones are larger,
  // brighter and move faster against the scroll; far ones barely drift.
  for (let i = 0; i < 44; i++) {
    const depth = 0.25 + sceneHash(i * 3 + 1) * 0.75;       // 0 far .. 1 near
    const fall = (sceneHash(i * 5 + 2) * h + t * (7 + depth * 17)) % (h * 1.08);
    const px = wrapX(sceneHash(i * 7 + 3) * (w + 80) - ws * (0.12 + depth * 0.55)
      + Math.sin(t * (0.7 + depth) + i * 1.9) * (6 + depth * 14), w + 80) - 40;
    const py = fall - h * 0.04;
    const r = 0.8 + depth * 2.6;
    if (i % 4 === 0) {                                       // leaf shard
      ctx.save(); ctx.translate(px, py); ctx.rotate(t * (0.8 + depth) + i);
      ctx.fillStyle = `rgba(${pal.leaf},${0.16 + depth * 0.38})`;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.9, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {                                                 // glowing spore
      ctx.fillStyle = `rgba(${pal.mote},${0.14 + depth * 0.5})`;
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      if (depth > 0.78) {
        ctx.fillStyle = `rgba(${pal.mote},0.10)`;
        ctx.beginPath(); ctx.arc(px, py, r * 3.1, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawSceneForeground(ctx, w, h, t, biome, ws) {
  const pal = SCENE_PALETTES[biome % SCENE_PALETTES.length];
  ctx.save();

  // Hanging vines framing the top corners (kept out of the centre so
  // nameplates / damage numbers stay readable).
  [0.015, 0.075, 0.925, 0.985].forEach((fx, vi) => {
    const vx = w * fx + Math.sin(t * 0.6 + vi * 2.2) * 3;
    const vlen = h * (0.20 + sceneHash(vi * 11 + biome) * 0.16);
    ctx.strokeStyle = `rgba(${pal.fore},0.62)`;
    ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(vx, -6);
    ctx.quadraticCurveTo(vx + Math.sin(t * 0.8 + vi) * 7, vlen * 0.55,
      vx + Math.sin(t * 0.9 + vi * 1.4) * 10, vlen);
    ctx.stroke();
    for (let i = 1; i <= 4; i++) {
      const p = i / 4, lx = vx + Math.sin(t * 0.9 + vi * 1.4) * 10 * p + (i % 2 ? 7 : -7);
      ctx.fillStyle = `rgba(${pal.fore},0.55)`;
      ctx.save(); ctx.translate(lx, vlen * p); ctx.rotate((i % 2 ? 0.7 : -0.7) + Math.sin(t + i) * 0.12);
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  });

  // Foreground root/grass silhouettes scrolling fastest (nearest plane).
  // Taller at the edges, low in the middle: a frame, not a curtain.
  const spacing = 26;
  const off = wrapX(ws * 1.65, spacing);
  ctx.lineCap = 'round';
  for (let x = -spacing; x < w + spacing; x += spacing) {
    const gx = x - off;
    const idx = Math.round((x + ws * 1.65) / spacing);
    const edge = Math.pow(Math.abs(gx / w - 0.5) * 2, 1.6);
    const blades = 3;
    for (let b = 0; b < blades; b++) {
      const bh = h * (0.035 + sceneHash(idx * 13 + b * 7) * 0.05) * (0.45 + edge * 1.15);
      const lean = Math.sin(t * 1.6 + idx * 0.7 + b * 1.3) * 4 + (b - 1) * 5;
      ctx.strokeStyle = `rgba(${pal.fore},${0.42 + edge * 0.34})`;
      ctx.lineWidth = 2.4 + edge * 1.6;
      ctx.beginPath();
      ctx.moveTo(gx + b * 7 - 7, h + 3);
      ctx.quadraticCurveTo(gx + b * 7 - 7 + lean * 0.4, h - bh * 0.6, gx + b * 7 - 7 + lean, h - bh);
      ctx.stroke();
    }
  }

  // A few large, very soft near-camera bokeh motes at the edges.
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 6; i++) {
    const depth = sceneHash(i * 17 + 4);
    const bx = wrapX(sceneHash(i * 19 + 6) * (w + 160) - ws * 0.9 - t * 9, w + 160) - 80;
    const by = h * (0.15 + sceneHash(i * 23 + 8) * 0.7) + Math.sin(t * 0.5 + i * 2.6) * 9;
    const br = 14 + depth * 30;
    const bg = ctx.createRadialGradient(bx, by, 2, bx, by, br);
    bg.addColorStop(0, `rgba(${pal.mote},0.07)`);
    bg.addColorStop(1, `rgba(${pal.mote},0)`);
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';

  // Permanent gentle vignette so the eye rests on the combatants.
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.58, h * 0.34, w * 0.5, h * 0.55, w * 0.72);
  vg.addColorStop(0, 'rgba(4,8,12,0)');
  vg.addColorStop(1, 'rgba(4,8,12,0.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawHero(ctx, x, y, t) {

  const breathe = Math.sin(t * 3.1) * 0.022;

  const sway = Math.sin(t * 2.4) * 0.025;

  // Keyframed rig pose: idle footwork -> windup crouch -> strike twist ->
  // follow-through -> recover. Bands lag separately in drawRiggedSprite.
  const atkPhase = heroAttackPhase();
  const footwork = Math.sin(t * 5.6);
  let atkScaleX = 1 + Math.abs(footwork) * 0.018;
  let atkScaleY = 1 - Math.abs(footwork) * 0.026;
  let atkSkew = footwork * 0.018;
  let rigBend = Math.sin(t * 2.4) * 0.012;
  let rigTwist = Math.sin(t * 5.6) * 0.018;
  if (atkPhase.name === 'windup') {
    const q = easeOutCubic(atkPhase.p);
    atkScaleX = 1 - q * 0.10; atkScaleY = 1 + q * 0.07; atkSkew = -q * 0.16;
    rigBend = -q * 0.13; rigTwist = -q * 0.34;
  } else if (atkPhase.name === 'strike') {
    const q = easeOutCubic(atkPhase.p);
    atkScaleX = 0.90 + q * 0.30; atkScaleY = 1.07 - q * 0.20; atkSkew = -0.16 + q * 0.42;
    rigBend = -0.13 + q * 0.34; rigTwist = -0.34 + q * 0.88;
  } else if (atkPhase.name === 'follow') {
    const q = easeInOut(atkPhase.p);
    atkScaleX = 1.20 - q * 0.13; atkScaleY = 0.87 + q * 0.08; atkSkew = 0.26 - q * 0.13;
    rigBend = 0.21 - q * 0.08; rigTwist = 0.54 - q * 0.30;
  } else if (atkPhase.name === 'recover') {
    const q = easeInOut(atkPhase.p);
    atkScaleX = 1.07 - q * 0.07; atkScaleY = 0.95 + q * 0.05; atkSkew = 0.13 * (1 - q);
    rigBend = 0.13 * (1 - q); rigTwist = 0.24 * (1 - q);
  }
  if (heroHurt > 0) { rigBend -= heroHurt * 0.09; rigTwist -= heroHurt * 0.16; }
  if (heroDodge > 0) { rigBend -= heroDodge * 0.10; rigTwist -= heroDodge * 0.18; }

  const dodgeSkew = -heroDodge * 0.26;

  const dodgeScaleY = 1 - heroDodge * 0.16;

  const hitSquashX = heroHurt > 0.2 ? 0.84 : 1;

  const hitSquashY = heroHurt > 0.2 ? 1.14 : 1;

  const tilt = sway + heroCritPose * 0.14 - heroDodge * 0.12 + heroLunge * 0.05 - heroHurt * 0.1;

  const stretchX = atkScaleX * hitSquashX * (1 + heroCritPose * 0.1);

  const stretchY = atkScaleY * dodgeScaleY * hitSquashY * (1 + breathe);

  const skewX = atkSkew + dodgeSkew + heroCritPose * 0.12;

  const drawH = Math.max(76, Math.min(138, bH * 0.34));


  // Real-time multi-segment flowing ink-and-jade scarf/ribbon trailing behind cloak

  const anchorX = x - drawH * 0.14, anchorY = y - drawH * 0.62;

  if (!Number.isFinite(scarfPts[1].x) || Math.hypot(scarfPts[1].x - anchorX, scarfPts[1].y - anchorY) > 90) {
    scarfPts.forEach((pt, i) => { pt.x = anchorX - i * 8; pt.y = anchorY + i * 2; });
  }

  scarfPts[0].x = anchorX; scarfPts[0].y = anchorY;

  for (let i = 1; i < scarfPts.length; i++) {

    const prev = scarfPts[i - 1], cur = scarfPts[i];

    const windX = -10 - (heroLunge * 14 + heroCritPose * 16) + Math.sin(t * 5.2 + i * 0.9) * 3.5;

    const windY = Math.cos(t * 4.4 + i * 1.1) * 2.8 + (heroDodge * 4);

    const tx = prev.x + windX * 0.72, ty = prev.y + windY;

    cur.x += (tx - cur.x) * 0.34;

    cur.y += (ty - cur.y) * 0.34;

  }

  ctx.save();

  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  ctx.strokeStyle = 'rgba(18,28,34,0.68)'; ctx.lineWidth = 6;

  ctx.beginPath(); ctx.moveTo(scarfPts[0].x, scarfPts[0].y);

  for (let i = 1; i < scarfPts.length; i++) ctx.lineTo(scarfPts[i].x, scarfPts[i].y);

  ctx.stroke();

  ctx.strokeStyle = 'rgba(110,235,190,0.75)'; ctx.lineWidth = 2.6;

  ctx.beginPath(); ctx.moveTo(scarfPts[0].x, scarfPts[0].y);

  for (let i = 1; i < scarfPts.length; i++) ctx.lineTo(scarfPts[i].x, scarfPts[i].y);

  ctx.stroke();

  ctx.restore();


  // Soft grounded contact shadow right on the dirt/stone path

  ctx.save();

  const shGrad = ctx.createRadialGradient(x, y + 2, 2, x, y + 2, drawH * 0.34);

  shGrad.addColorStop(0, 'rgba(6,10,14,0.58)');

  shGrad.addColorStop(1, 'rgba(6,10,14,0)');

  ctx.fillStyle = shGrad;

  const shadowScale = atkPhase.name === 'strike' ? 0.78 : atkPhase.name === 'windup' ? 1.12 : 1;
  ctx.beginPath(); ctx.ellipse(x, y + 2, drawH * 0.34 * shadowScale, drawH * 0.08 * shadowScale, 0, 0, Math.PI * 2); ctx.fill();

  ctx.restore();


  if (ART_READY.hero) {

    const img = ART.hero;

    const ratio = (img.naturalWidth || 317) / (img.naturalHeight || 320);

    const drawW = drawH * ratio;

    ctx.save();
    if (state && state.shield > 0) {
      ctx.strokeStyle = 'rgba(235,212,92,0.72)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, y + 3 - drawH * 0.48, drawW * 0.46, drawH * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const biome = state ? stageBg(currentMode(), state.stageIndex).biome : 0;
    ctx.shadowColor = biome === 0 ? 'rgba(130,245,200,0.28)' : biome === 1 ? 'rgba(255,198,110,0.34)' : 'rgba(220,175,255,0.28)';
    ctx.shadowBlur = 10;
    const heroPose = {
      sx: stretchX, sy: stretchY, bend: rigBend + skewX * 0.22,
      twist: tilt + rigTwist, sway: atkPhase.name === 'idle' ? 0.020 : 0.008,
      gait: t * 5.6
    };
    if (atkPhase.name === 'strike' || atkPhase.name === 'follow') {
      const trailP = atkPhase.name === 'strike' ? atkPhase.p : 1 - atkPhase.p * 0.55;
      ctx.save();
      for (let i = 2; i >= 1; i--) {
        ctx.globalAlpha = 0.10 + trailP * 0.10;
        drawRiggedSprite(ctx, SIL.heroDodge || img, x - drawW * 0.46 + drawW / 2 - i * 20 * trailP, y + 3, drawW, drawH, heroPose);
      }
      ctx.globalAlpha = 0.35 + trailP * 0.55;
      ctx.strokeStyle = heroAttack.crit ? '#ffe07d' : '#8ef2cb';
      ctx.lineWidth = 5 + trailP * 5; ctx.lineCap = 'round';
      ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(x + drawH * 0.34, y - drawH * 0.52, drawH * (0.34 + trailP * 0.22), -1.15 + trailP * 0.25, 0.72 + trailP * 0.35);
      ctx.stroke();
      ctx.globalAlpha *= 0.55; ctx.lineWidth *= 0.45;
      ctx.beginPath();
      ctx.arc(x + drawH * 0.30, y - drawH * 0.50, drawH * (0.27 + trailP * 0.18), -0.95 + trailP * 0.25, 0.55 + trailP * 0.35);
      ctx.stroke();
      ctx.restore();
    }
    // Rim light from the canopy light (upper right): a shifted silhouette
    // behind the sprite leaves a bright edge on that side only.
    if (SIL.heroWhite) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.30 + heroCritPose * 0.25;
      drawRiggedSprite(ctx, SIL.heroWhite, x - drawW * 0.46 + drawW / 2 + 2.5, y + 0.5, drawW, drawH, heroPose);
      ctx.restore();
    }
    drawRiggedSprite(ctx, img, x - drawW * 0.46 + drawW / 2, y + 3, drawW, drawH, heroPose);
    ctx.shadowBlur = 0;
    if (heroHurt > 0.2 && SIL.heroHurt) {
      ctx.globalAlpha = Math.min(0.7, heroHurt * 0.75);
      drawRiggedSprite(ctx, SIL.heroHurt, x - drawW * 0.46 + drawW / 2, y + 3, drawW, drawH, heroPose);
    } else if (heroCritPose > 0.35 && SIL.heroWhite) {
      ctx.globalAlpha = (heroCritPose - 0.35) * 0.35;
      drawRiggedSprite(ctx, SIL.heroWhite, x - drawW * 0.46 + drawW / 2, y + 3, drawW, drawH, heroPose);
    }
    ctx.restore();

  } else {

    const hs = Math.max(0.62, Math.min(0.84, bH / 460));

    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(hs * stretchX, hs * stretchY);

    ctx.fillStyle = heroHurt > 0.25 ? '#ff7c7c' : '#efe9dc';

    ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(8, -34); ctx.lineTo(11, -6); ctx.lineTo(-9, -6); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#2d4d40';

    ctx.beginPath(); ctx.moveTo(-18, -46); ctx.quadraticCurveTo(1, -62, 20, -46); ctx.closePath(); ctx.fill();

    ctx.restore();

  }


  ctx.fillStyle = 'rgba(0,0,0,0.52)'; ctx.beginPath(); ctx.roundRect(x - 20, y + 6, 40, 4, 2); ctx.fill();

  ctx.fillStyle = '#f5c85b'; ctx.beginPath(); ctx.roundRect(x - 19, y + 7, 38 * Math.min(1, state.heroAtkTimer), 2, 1.5); ctx.fill();

}


function drawEnemy(ctx, e, x, y, t) {

  if (e.dead && (e.deathTimer || 0) <= 0) return;

  const envScale = Math.max(0.60, Math.min(0.82, bH / 460));

  const s = e.size * envScale, bob = Math.sin(t * 3.4 + e.bobOffset) * 2.2;

  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);

  const flash = e.hurt > 0.25;

  ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(0, 2 - bob / s, 20, 6, 0, 0, Math.PI * 2); ctx.fill();


  // Cohesive illustrated sprite mapping for ALL enemies with distinct keyframed motion!

  const spriteKey = e.sprite || (e.kind === 'boss' ? 'boss' : 'imp');

  if (ART_READY[spriteKey]) {

    ctx.restore();

    const img = ART[spriteKey];

    const silKey = spriteKey + 'White';

    const isHover = e.motion === 'hover' || e.motion === 'float';

    const baseH = (e.role === 'boss'

      ? Math.max(132, Math.min(238, bH * 0.59))

      : e.role === 'elite'

        ? Math.max(94, Math.min(164, bH * 0.42))

        : Math.max(72, Math.min(126, bH * 0.31))) * (e.size || 1);

    const ratio = (img.naturalWidth || 300) / (img.naturalHeight || 300);

    const drawW = baseH * ratio;


    // Per-mob motion: march/idle cycle by motion family + attack anticipation/strike/recover
    let offY = 0, rot = 0, sx = 1, sy = 1, skew = 0, offX = 0;
    const at = e.animTime || t, ph = e.bobOffset || 0, march = e.marching ? 1 : 0.45;
    const gait = e.gaitPhase || 0;
    // Attack keyframes are time-based and damage lands at ENEMY_ATTACK_HIT_AT:
    // windup (pull back/up) -> strike (fast in) -> follow -> recover.
    const atkT = e.attackT || 999;
    let strike = 0, windup = 0;
    if (atkT < 0.22) { windup = easeOutCubic(atkT / 0.22); strike = -0.55 * windup; }
    else if (atkT < ENEMY_ATTACK_HIT_AT) strike = -0.55 + 1.55 * easeOutCubic((atkT - 0.22) / (ENEMY_ATTACK_HIT_AT - 0.22));
    else if (atkT < 0.48) strike = 1.0 - 0.35 * easeInOut((atkT - ENEMY_ATTACK_HIT_AT) / 0.14);
    else if (atkT < ENEMY_ATTACK_DUR) strike = 0.65 * (1 - easeInOut((atkT - 0.48) / (ENEMY_ATTACK_DUR - 0.48)));
    if (e.motion === 'hover') {
      offY = -20 + Math.sin(at * 6.2 + ph) * 7 * march;
      rot = Math.cos(at * 3.1 + ph) * 0.07 - strike * 0.30;
      sy = 1 + Math.sin(at * 12.4 + ph) * 0.05; sx = 1 + Math.cos(at * 12.4 + ph) * 0.03;
      offX = -strike * 26;
    } else if (e.motion === 'float') {
      offY = -14 + Math.sin(at * 2.7 + ph) * 6;
      rot = Math.sin(at * 2.4 + ph) * 0.09 - strike * 0.20;
      sx = 1 + strike * 0.10; sy = 1 - strike * 0.07; offX = -strike * 16;
    } else if (e.motion === 'slither') {
      offY = Math.sin(at * 7.0 + ph) * 2.5;
      rot = Math.sin(at * 5.2 + ph) * 0.10 * march - strike * 0.26;
      skew = Math.sin(at * 5.2 + ph) * 0.14 * march - strike * 0.18;
      sx = 1 + strike * 0.16; sy = 1 - strike * 0.08; offX = -strike * 30;
    } else if (e.motion === 'hop') {
      const hop = Math.abs(Math.sin(e.marching ? gait : at * 3.2 + ph));
      offY = -hop * (e.marching ? 13 : 6);
      sy = 1 - (1 - hop) * 0.13 + strike * 0.06; sx = 1 + (1 - hop) * 0.10;
      rot = Math.sin(e.marching ? gait : at * 3.2 + ph) * 0.07 - strike * 0.22; offX = -strike * 24;
    } else if (e.motion === 'stomp') {
      const stride = Math.sin(e.marching ? gait : at * 1.8 + ph);
      offY = -Math.abs(stride) * 4 * march;
      rot = stride * 0.035 * march - strike * 0.16;
      sy = 1 + Math.sin(e.marching ? gait * 2 : at * 1.8 + ph) * 0.035 + strike * 0.05; sx = 1 - strike * 0.03;
      offX = -strike * 18;
    } else if (e.motion === 'charge') {
      const hop = Math.abs(Math.sin(e.marching ? gait : at * 4.0 + ph));
      offY = -hop * 7 * march;
      rot = Math.sin(e.marching ? gait : at * 4.0 + ph) * 0.09 * march - strike * 0.30;
      skew = -strike * 0.22; sx = 1 + strike * 0.13; sy = 1 - strike * 0.09;
      offX = -strike * 34;
    } else { // stalk
      const stride = Math.sin(e.marching ? gait : at * 2.6 + ph);
      offY = -Math.abs(stride) * 5 * march;
      rot = stride * 0.045 * march - strike * 0.24;
      sx = 1 + strike * 0.11; sy = 1 - strike * 0.07 + Math.sin(e.marching ? gait * 2 : at * 2.6 + ph) * 0.03;
      offX = -strike * 28;
    }
    if (windup > 0) { offY -= windup * (isHover ? 10 : 5); sx *= 1 - windup * 0.07; sy *= 1 + windup * 0.09; }
    if (e.hurt > 0) { offX += e.hurt * 13; rot += e.hurt * 0.10; }
    // Death: sink, tilt, shrink and fade over deathTimer
    let deathAlpha = 1;
    if (e.dead) {
      const dp = 1 - Math.max(0, e.deathTimer || 0) / DEATH_DUR;
      deathAlpha = Math.max(0, 1 - Math.max(0, dp - 0.35) * 1.55);
      offY += dp * dp * 22; rot += dp * 0.72; sx *= 1 - dp * 0.12; sy *= 1 - dp * 0.42;
    }

    // Crisp hit squash-and-stretch + recoil tilt

    if (flash) { sx *= 0.82; sy *= 1.16; rot += 0.14; }


    // Ground contact shadow

    ctx.save();

    const airLift = Math.max(0, -offY) / Math.max(1, baseH);
    const shW = drawW * (isHover ? 0.28 : 0.36) * Math.max(0.62, 1 - airLift * 0.55);

    const bsh = ctx.createRadialGradient(x, y + 3, 2, x, y + 3, shW);

    bsh.addColorStop(0, isHover ? 'rgba(6,8,12,0.38)' : 'rgba(6,8,12,0.58)');

    bsh.addColorStop(1, 'rgba(6,8,12,0)');

    ctx.fillStyle = bsh;

    ctx.beginPath(); ctx.ellipse(x, y + 3, shW, baseH * 0.055, 0, 0, Math.PI * 2); ctx.fill();

    ctx.restore();


    // Windup telegraph: a growing claw arc toward the hero before impact.
    if (windup > 0 && !e.dead) {
      ctx.save();
      ctx.globalAlpha = 0.25 + windup * 0.55;
      ctx.strokeStyle = '#ff5d6c'; ctx.lineWidth = 2 + windup * 2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x - drawW * 0.34, y - baseH * 0.55, 12 + windup * 20, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.font = `900 ${13 + windup * 5}px sans-serif`; ctx.textAlign = 'center';
      ctx.fillText('!', x, y - baseH - 18 - windup * 5);
      ctx.restore();
    }

    if (atkT >= 0.22 && atkT < 0.48 && !e.dead) {
      const clawP = atkT < ENEMY_ATTACK_HIT_AT
        ? (atkT - 0.22) / (ENEMY_ATTACK_HIT_AT - 0.22)
        : 1 - (atkT - ENEMY_ATTACK_HIT_AT) / 0.14;
      ctx.save();
      ctx.globalAlpha = 0.35 + clawP * 0.6;
      ctx.strokeStyle = '#ff8a96'; ctx.lineCap = 'round'; ctx.shadowColor = '#ff4252'; ctx.shadowBlur = 12;
      for (let i = -1; i <= 1; i++) {
        ctx.lineWidth = 3.5 - Math.abs(i);
        ctx.beginPath();
        ctx.arc(x + offX - drawW * 0.30, y - baseH * (0.55 + i * 0.10), 16 + clawP * 30, Math.PI * 0.78, Math.PI * 1.30);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    const jitter = flash ? Math.sin(t * 70 + ph) * 2.2 * e.hurt : 0;
    ctx.globalAlpha = deathAlpha;
    if (e.role === 'boss') { ctx.shadowColor = 'rgba(255,112,68,0.34)'; ctx.shadowBlur = 14; }
    else if (e.role === 'elite') { ctx.shadowColor = 'rgba(218,52,66,0.28)'; ctx.shadowBlur = 10; }
    const hueDeg = e.tint || e.bossHue || 0;
    if (hueDeg) ctx.filter = `hue-rotate(${hueDeg}deg) saturate(1.15)`;
    const deathP = e.dead ? 1 - Math.max(0, e.deathTimer || 0) / DEATH_DUR : 0;
    const enemyPose = {
      sx, sy,
      bend: -strike * 0.15 + skew * 0.45 + (e.hurt || 0) * 0.09,
      twist: rot,
      sway: e.marching ? 0.034 : 0.012,
      gait: e.marching ? gait : at * 2.6 + ph,
      drop: deathP
    };
    if (SIL[silKey] && !e.dead) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = (e.role === 'boss' ? 0.34 : e.role === 'elite' ? 0.30 : 0.24) * deathAlpha;
      drawRiggedSprite(ctx, SIL[silKey], x + jitter + offX + 2.5, y + 1.5 + offY, drawW, baseH, enemyPose);
      ctx.restore();
    }
    drawRiggedSprite(ctx, img, x + jitter + offX, y + 4 + offY, drawW, baseH, enemyPose);
    ctx.filter = 'none'; ctx.shadowBlur = 0;
    if (flash && SIL[silKey]) {
      ctx.globalAlpha = Math.min(0.8, e.hurt * 0.85);
      drawRiggedSprite(ctx, SIL[silKey], x + jitter + offX, y + 4 + offY, drawW, baseH, enemyPose);
    }
    ctx.restore();


    if (e.dead) return;
    // HP bar cleanly positioned above sprite

    const barW = e.role === 'boss' ? 84 : e.role === 'elite' ? 64 : 44;

    const barY = y + offY - baseH - 7;

    ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.roundRect(x - barW * 0.5, barY, barW, 5, 2.5); ctx.fill();

    ctx.fillStyle = '#e8566d'; ctx.beginPath(); ctx.roundRect(x - barW * 0.5 + 1, barY + 1, (barW - 2) * (e.hp / e.maxHp), 3, 1.5); ctx.fill();
    if (e.shieldHp > 0) { ctx.fillStyle = '#7cc7ff'; ctx.fillRect(x - barW * 0.5, barY - 3, barW * Math.min(1, e.shieldHp / (e.maxHp * 0.22)), 2); }
    ctx.font = e.role === 'elite' ? '900 12px sans-serif' : '700 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = e.role === 'elite' ? '#ffb03a' : 'rgba(255,255,255,0.92)';
    const nameText = e.bossNo ? T().bossName(e.bossNo) : (T().enemies[e.kind] || e.kind);
    // Wave stacks pile names on one spot: when crowded, keep only
    // elite/boss names (HP bars stay) so the stack stays readable.
    const weakIcon = { fire: '🔥', ice: '❄', lightning: '⚡', poison: '☠', physical: '⚔' }[enemyElements(e.kind).weak] || '';
    if (getAliveEnemies().length <= 4 || e.role !== 'normal')
      ctx.fillText((e.role === 'elite' ? `★${T().tags.elite} ` : '') + nameText + ' ' + weakIcon, x, barY - 6);
    else ctx.fillText(weakIcon, x, barY - 6);

    return;

  } else if (e.kind === 'boss') {

    // Original silhouette fallback: Towering Antlered Root-Stag / Bell-Wood Sovereign

    ctx.strokeStyle = flash ? '#fff' : '#2f453b';

    ctx.lineWidth = 5; ctx.lineCap = 'round';

    // Sweeping branch antlers

    ctx.beginPath();

    ctx.moveTo(-6, -46); ctx.quadraticCurveTo(-24, -68, -32, -84);

    ctx.moveTo(-20, -64); ctx.lineTo(-12, -78);

    ctx.moveTo(6, -46); ctx.quadraticCurveTo(26, -68, 34, -82);

    ctx.moveTo(20, -62); ctx.lineTo(14, -76);

    ctx.stroke();

    // Hanging glowing jade spirit bells on antlers

    const sway = Math.sin(t * 3.6) * 2.5;

    ctx.fillStyle = '#f5c85b';

    ctx.beginPath(); ctx.arc(-28 + sway, -72, 4.5, 0, Math.PI * 2); ctx.fill();

    ctx.beginPath(); ctx.arc(30 - sway, -70, 4.5, 0, Math.PI * 2); ctx.fill();

    // Root torso & flowing dark cedar cloak

    ctx.fillStyle = flash ? '#ffdddd' : '#202e28';

    ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(-16, -48); ctx.quadraticCurveTo(0, -58, 16, -48); ctx.lineTo(24, 2); ctx.closePath(); ctx.fill();

    // Carved white mask face

    ctx.fillStyle = flash ? '#fff' : '#e8dfcd';

    ctx.beginPath(); ctx.ellipse(0, -40, 12, 14, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#5fd4a8';

    ctx.beginPath(); ctx.arc(-4, -41, 2.8, 0, Math.PI * 2); ctx.arc(4, -41, 2.8, 0, Math.PI * 2); ctx.fill();

    // Glowing amber core in chest

    const pulse = 0.7 + Math.sin(t * 4) * 0.3;

    ctx.fillStyle = `rgba(245, 200, 91, ${pulse})`;

    ctx.beginPath(); ctx.arc(0, -20, 7, 0, Math.PI * 2); ctx.fill();

  } else if (e.kind === 'sentinel') {

    // Cracked Temple Bell Spirit

    ctx.fillStyle = flash ? '#ffb3b3' : '#536166';

    ctx.beginPath(); ctx.moveTo(-14, -44); ctx.quadraticCurveTo(0, -56, 14, -44); ctx.lineTo(20, -10); ctx.lineTo(-20, -10); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#f5c85b'; ctx.beginPath(); ctx.arc(0, -26, 6, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#2d373b'; ctx.fillRect(-3, -10, 6, 8);

  } else if (e.kind === 'moth') {

    // Paper-talisman winged moth

    const wf = Math.sin(t * 12) * 5;

    ctx.fillStyle = flash ? '#ffe0e0' : '#f0e6d2';

    ctx.beginPath(); ctx.roundRect(-24, -30 + wf, 18, 22, 3); ctx.fill();

    ctx.beginPath(); ctx.roundRect(6, -30 - wf, 18, 22, 3); ctx.fill();

    ctx.fillStyle = '#c9404b';

    ctx.fillRect(-17, -25 + wf, 4, 12); ctx.fillRect(13, -25 - wf, 4, 12);

    ctx.fillStyle = '#262129'; ctx.beginPath(); ctx.ellipse(0, -20, 6, 12, 0, 0, Math.PI * 2); ctx.fill();

  } else if (e.kind === 'fox') {

    // Ink-fox phantom with brush tails

    ctx.strokeStyle = '#332942'; ctx.lineWidth = 6; ctx.lineCap = 'round';

    ctx.beginPath();

    ctx.moveTo(10, -14); ctx.quadraticCurveTo(28, -28 + Math.sin(t * 5) * 4, 34, -18);

    ctx.moveTo(10, -12); ctx.quadraticCurveTo(26, -6, 36, -12);

    ctx.stroke();

    ctx.fillStyle = flash ? '#ff9e9e' : '#262033';

    ctx.beginPath(); ctx.ellipse(0, -18, 15, 17, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#f2eae0'; ctx.beginPath(); ctx.moveTo(-10, -32); ctx.lineTo(-14, -44); ctx.lineTo(-2, -34); ctx.fill();

    ctx.beginPath(); ctx.moveTo(10, -32); ctx.lineTo(14, -44); ctx.lineTo(2, -34); ctx.fill();

    ctx.fillStyle = '#ff9c6e'; ctx.beginPath(); ctx.arc(-5, -20, 2.5, 0, Math.PI * 2); ctx.arc(5, -20, 2.5, 0, Math.PI * 2); ctx.fill();

  } else {

    // Horned moss sprite / forest beast

    ctx.fillStyle = flash ? '#ff7c7c' : (e.kind === 'turtle' ? '#3d5952' : e.kind === 'mushroom' ? '#7a3f57' : '#273a32');

    ctx.beginPath(); ctx.ellipse(0, -18, 16, 18, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#8ae3b2';

    ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-10, -44); ctx.lineTo(-1, -36); ctx.fill();

    ctx.fillStyle = '#fff5d1'; ctx.beginPath(); ctx.arc(-5, -20, 2.6, 0, Math.PI * 2); ctx.arc(5, -20, 2.6, 0, Math.PI * 2); ctx.fill();

  }

  ctx.restore();


  const bw = e.kind === 'boss' ? 108 : 62;

  const bx = x - bw / 2, by = y - 50 * s - (e.kind === 'boss' ? 40 : 10);

  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 7, 3); ctx.fill();

  ctx.fillStyle = e.kind === 'boss' ? '#e85866' : '#eb637c'; ctx.beginPath(); ctx.roundRect(bx + 1, by + 1, (bw - 2) * Math.max(0, e.hp / e.maxHp), 5, 2.5); ctx.fill();

  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(bx, y + 7, bw, 5, 3); ctx.fill();

  ctx.fillStyle = '#f09b38'; ctx.beginPath(); ctx.roundRect(bx + 1, y + 8, (bw - 2) * Math.min(1, e.atkTimer), 3, 2); ctx.fill();

  if (e.burn > 0) { ctx.fillStyle = '#ff9c54'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`🔥 ${e.burn}`, x, by - 5); }

}


function drawBattleCanvas() {

  const t = state ? state.heroAnim : 0;

  bCtx.save();

  const sx = ((Math.random() - 0.5) * 1.6 + shakeDirX * 0.65) * hitShake;

  const sy = ((Math.random() - 0.5) * 1.6 + shakeDirY * 0.65) * hitShake;

  // Camera: slow breathing zoom + a small punch-in on heavy hits, centred
  // between the combatants. Scale stays >= 1 so no edge gaps appear.
  const camScale = 1.02 + Math.sin(t * 0.35) * 0.004 + Math.min(0.02, hitShake * 0.0018);
  const focalX = bW * 0.48, focalY = bH * 0.66;
  bCtx.translate(focalX + sx, focalY + sy);
  bCtx.scale(camScale, camScale);
  bCtx.translate(-focalX, -focalY);

  drawBiomeBg(bCtx, bW, bH, t, state ? state.stageIndex : 0);

  const sceneBiome = state ? stageBg(currentMode(), state.stageIndex).biome : 0;
  drawSceneBackdrop(bCtx, bW, bH, t, sceneBiome, worldScroll);


  // Ground dust puffs

  dustPuffs.forEach(d => {

    bCtx.globalAlpha = Math.max(0, d.life * 0.45);

    bCtx.fillStyle = '#e8dfd1';

    bCtx.beginPath(); bCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2); bCtx.fill();

  });

  bCtx.globalAlpha = 1;


  // Dodge afterimages (잔상) using tinted faded copies of the hero sprite

  afterimages.forEach(img => {

    const drawH = Math.max(76, Math.min(138, bH * 0.34));

    bCtx.save();

    bCtx.globalAlpha = Math.max(0, img.life * 0.46);

    if (SIL.heroDodge && ART_READY.hero) {

      const ratio = (ART.hero.naturalWidth || 317) / (ART.hero.naturalHeight || 320);

      const drawW = drawH * ratio;

      bCtx.translate(img.x, img.y + 3);

      bCtx.rotate(-0.18);

      bCtx.drawImage(SIL.heroDodge, -drawW * 0.46, -drawH, drawW, drawH);

    } else {

      bCtx.translate(img.x, img.y); bCtx.scale(0.7, 0.7);

      bCtx.fillStyle = '#8ef2cb';

      bCtx.beginPath(); bCtx.ellipse(0, -24, 14, 24, -0.2, 0, Math.PI * 2); bCtx.fill();

    }

    bCtx.restore();

  });

  bCtx.globalAlpha = 1;


  // Buff / defeat / crit aura rings

  auraRings.forEach(a => {

    bCtx.save();

    bCtx.globalAlpha = Math.max(0, a.life * 0.72);

    bCtx.strokeStyle = a.color;

    bCtx.lineWidth = Math.max(1, 3 * a.life);

    bCtx.beginPath(); bCtx.ellipse(a.x, a.y, a.r, a.r * 0.45, 0, 0, Math.PI * 2); bCtx.stroke();

    bCtx.restore();

  });


  const hp = getHeroPos(); drawHero(bCtx, hp.x, hp.y, t);

  if (state) [...state.enemies].sort((a, b) => (a.laneY || 0) - (b.laneY || 0)).forEach(e => { const ep = getEnemyPos(e); drawEnemy(bCtx, e, ep.x, ep.y, t); });

  // Nearest plane in front of the combatants (edges only), then effects
  // and damage numbers render above it so readability is untouched.
  drawSceneForeground(bCtx, bW, bH, t, sceneBiome, worldScroll);


  // Dodge horizontal wind streaks

  windStreaks.forEach(w => {

    bCtx.save();

    bCtx.globalAlpha = Math.max(0, w.life * 0.75);

    bCtx.strokeStyle = '#c4ffe6'; bCtx.lineWidth = 2; bCtx.lineCap = 'round';

    bCtx.beginPath(); bCtx.moveTo(w.x, w.y); bCtx.lineTo(w.x + w.len, w.y); bCtx.stroke();

    bCtx.restore();

  });


  // Noir chiaroscuro dim/vignette during heavy hits, crits & boss strikes

  if (noirVignette > 0.02) {

    bCtx.save();

    const nv = bCtx.createRadialGradient(bW * 0.48, bH * 0.62, bH * 0.12, bW * 0.5, bH * 0.5, bW * 0.62);

    nv.addColorStop(0, `rgba(10,12,16,${noirVignette * 0.22})`);

    nv.addColorStop(1, `rgba(6,8,12,${noirVignette * 0.78})`);

    bCtx.fillStyle = nv; bCtx.fillRect(0, 0, bW, bH);

    bCtx.restore();

  }


  // Calligraphic sumi-ink droplets & crimson petal shards (no graphic gore)

  inkPetals.forEach(p => {

    bCtx.save(); bCtx.translate(p.x, p.y); bCtx.rotate(p.rot);

    bCtx.globalAlpha = Math.max(0, p.life);

    bCtx.fillStyle = p.crimson ? '#d92638' : '#0b0e14';

    if (p.crimson) {

      bCtx.beginPath(); bCtx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, Math.PI * 2); bCtx.fill();

    } else {

      bCtx.beginPath(); bCtx.arc(0, 0, p.r * 0.72, 0, Math.PI * 2); bCtx.fill();

    }

    bCtx.restore();

  });


  // Stark Noir Slash Arcs: sumi-ink black outer trail + razor silver/white core + crimson flicker

  slashArcs.forEach(a => {

    bCtx.save(); bCtx.translate(a.x, a.y); bCtx.rotate(a.angle); bCtx.lineCap = 'round';

    if (a.sweep) {

      const radX = a.crit ? 64 : 52, radY = a.crit ? 20 : 15;

      bCtx.strokeStyle = `rgba(10,12,16,${a.life * 0.88})`;

      bCtx.lineWidth = (a.crit ? 15.5 : 11) * a.life;

      bCtx.beginPath(); bCtx.ellipse(0, 0, radX, radY, 0, 0.16, Math.PI * 1.66); bCtx.stroke();

      bCtx.strokeStyle = `rgba(218,38,56,${a.life * (a.crit ? 0.9 : 0.58)})`;

      bCtx.lineWidth = (a.crit ? 7.5 : 4.5) * a.life;

      bCtx.beginPath(); bCtx.ellipse(2, 1, radX - 1, radY, 0, 0.22, Math.PI * 1.62); bCtx.stroke();

      bCtx.strokeStyle = `rgba(248,250,255,${a.life})`;

      bCtx.lineWidth = (a.crit ? 3.8 : 2.8) * a.life;

      bCtx.beginPath(); bCtx.ellipse(0, 0, radX - 2, radY - 1, 0, 0.26, Math.PI * 1.56); bCtx.stroke();

      if (a.crit) {

        bCtx.strokeStyle = `rgba(224,42,58,${a.life * 0.85})`;

        bCtx.lineWidth = 3 * a.life;

        bCtx.beginPath(); bCtx.ellipse(-5, -3, radX + 11, radY + 6, -0.08, 0.34, Math.PI * 1.48); bCtx.stroke();

      }

    } else {

      bCtx.strokeStyle = `rgba(10,12,16,${a.life * 0.8})`; bCtx.lineWidth = 9.5 * a.life;

      bCtx.beginPath(); bCtx.arc(0, 0, 27, -1.05, 1.15); bCtx.stroke();

      bCtx.strokeStyle = `rgba(218,38,56,${a.life * 0.52})`; bCtx.lineWidth = 5 * a.life;

      bCtx.beginPath(); bCtx.arc(1, 0, 26, -0.98, 1.08); bCtx.stroke();

      bCtx.strokeStyle = `rgba(248,250,255,${a.life})`; bCtx.lineWidth = 2.6 * a.life;

      bCtx.beginPath(); bCtx.arc(0, 0, 26, -0.95, 1.05); bCtx.stroke();

    }

    bCtx.restore();

  });


  // Brief Noir Impact Frame flash on Critical Hits & Boss/Elite kills

  if (impactFrame > 0) {

    bCtx.save();

    const ia = Math.min(0.68, impactFrame * 9);

    bCtx.fillStyle = `rgba(245,244,240,${ia * 0.28})`;

    bCtx.fillRect(0, 0, bW, bH);

    bCtx.strokeStyle = `rgba(220,32,52,${ia * 0.92})`;

    bCtx.lineWidth = 5;

    bCtx.beginPath(); bCtx.moveTo(bW * 0.16, bH * 0.8); bCtx.lineTo(bW * 0.86, bH * 0.18); bCtx.stroke();

    bCtx.restore();

  }


  // Ranged projectiles arcing toward the hero
  projectiles.forEach(pr => {
    const k = Math.min(1, pr.t / pr.dur);
    const x = pr.x0 + (pr.x1 - pr.x0) * k;
    const y = pr.y0 + (pr.y1 - pr.y0) * k - Math.sin(k * Math.PI) * 26;
    const px = pr.x0 + (pr.x1 - pr.x0) * Math.max(0, k - 0.09);
    const py = pr.y0 + (pr.y1 - pr.y0) * Math.max(0, k - 0.09) -
      Math.sin(Math.max(0, k - 0.09) * Math.PI) * 26;
    bCtx.save();
    bCtx.strokeStyle = 'rgba(255,170,80,0.75)'; bCtx.lineWidth = 2.4; bCtx.lineCap = 'round';
    bCtx.beginPath(); bCtx.moveTo(px, py); bCtx.lineTo(x, y); bCtx.stroke();
    bCtx.fillStyle = '#ffd9a0'; bCtx.shadowColor = '#ff9a3d'; bCtx.shadowBlur = 9;
    bCtx.beginPath(); bCtx.arc(x, y, 4.2, 0, Math.PI * 2); bCtx.fill();
    bCtx.restore();
  });

  // Crisp radial impact starbursts

  impactBursts.forEach(b => {

    bCtx.save(); bCtx.translate(b.x, b.y);

    bCtx.globalAlpha = Math.max(0, b.life);

    bCtx.fillStyle = b.color;

    bCtx.beginPath(); bCtx.arc(0, 0, b.r * 0.42 * b.life, 0, Math.PI * 2); bCtx.fill();

    bCtx.strokeStyle = b.tint; bCtx.lineWidth = 2.2 * b.life;

    for (let i = 0; i < b.rays; i++) {

      const ang = (i / b.rays) * Math.PI * 2 + 0.25;

      const r1 = b.r * 0.35, r2 = b.r * (1.15 - b.life * 0.2);

      bCtx.beginPath();

      bCtx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);

      bCtx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);

      bCtx.stroke();

    }

    bCtx.restore();

  });


  // Diagonal crit speed lines

  speedLines.forEach(s => {

    bCtx.save(); bCtx.translate(s.x, s.y); bCtx.rotate(s.angle);

    bCtx.globalAlpha = Math.max(0, s.life * 0.8);

    bCtx.strokeStyle = s.color; bCtx.lineWidth = 2; bCtx.lineCap = 'round';

    bCtx.beginPath(); bCtx.moveTo(-s.len * 0.5, 0); bCtx.lineTo(s.len * 0.5, 0); bCtx.stroke();

    bCtx.restore();

  });


  particles.forEach(p => {
    bCtx.save();
    bCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
    if (p.kind === 'spark') {
      // Elongated along velocity: reads as a struck spark, not a dot.
      const ang = Math.atan2(p.vy, p.vx);
      const len = Math.min(26, 7 + Math.hypot(p.vx, p.vy) * 0.07);
      bCtx.strokeStyle = p.color; bCtx.lineWidth = Math.max(1, p.r * 0.85); bCtx.lineCap = 'round';
      bCtx.shadowColor = p.color; bCtx.shadowBlur = 7;
      bCtx.beginPath();
      bCtx.moveTo(p.x - Math.cos(ang) * len, p.y - Math.sin(ang) * len);
      bCtx.lineTo(p.x, p.y); bCtx.stroke();
    } else if (p.kind === 'chip') {
      bCtx.translate(p.x, p.y); bCtx.rotate(p.rot || 0);
      bCtx.fillStyle = p.color;
      bCtx.beginPath();
      bCtx.moveTo(-p.r, p.r * 0.6); bCtx.lineTo(0, -p.r); bCtx.lineTo(p.r, p.r * 0.5);
      bCtx.closePath(); bCtx.fill();
    } else {
      bCtx.fillStyle = p.color; bCtx.shadowColor = p.color; bCtx.shadowBlur = 9;
      bCtx.beginPath(); bCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); bCtx.fill();
    }
    bCtx.restore();
  });

  bCtx.globalAlpha = 1;

  floaters.forEach(f => {

    const lifeRatio = f.life / (f.maxLife || 1);
    const popScale = f.pop && lifeRatio > 0.72
      ? 1 + (lifeRatio - 0.72) * (f.kind === 'crit' ? 2.4 : 1.15) : 1;

    bCtx.save();

    bCtx.globalAlpha = Math.max(0, Math.min(1, f.life));

    bCtx.translate(f.x, f.y); bCtx.scale(popScale, popScale);

    bCtx.font = `900 ${f.size}px sans-serif`; bCtx.textAlign = 'center';

    if (f.kind === 'crit') { bCtx.shadowColor = 'rgba(255,64,80,0.95)'; bCtx.shadowBlur = 14; }
    else if (f.kind === 'heal') { bCtx.shadowColor = 'rgba(46,230,140,0.9)'; bCtx.shadowBlur = 10; }

    bCtx.strokeStyle = f.kind === 'crit' ? 'rgba(90,4,18,0.95)' : 'rgba(10,14,20,0.9)';
    bCtx.lineWidth = f.kind === 'crit' ? 5 : 3.5; bCtx.lineJoin = 'round';

    bCtx.strokeText(f.text, 0, 0); bCtx.fillStyle = f.color; bCtx.fillText(f.text, 0, 0);

    bCtx.restore();

  });

  bCtx.globalAlpha = 1; bCtx.restore();

}


/* ================= ROUTE MAP ================= */

let mapNodeCoords = [];
function drawNodeMap() {
  const canvas = document.getElementById('map-canvas');
  if (!canvas || !state || !state.map) return;
  ensureMapLayers(state.stageIndex);
  const wrap = canvas.parentElement;
  const w = Math.max(260, wrap.clientWidth), h = Math.max(150, wrap.clientHeight);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#21192b'); bg.addColorStop(0.5, '#121924'); bg.addColorStop(1, '#142228');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

  // Window of layers around the current position: past path on the left,
  // the reachable choices and what they lead to on the right.
  const fromLayer = Math.max(0, state.stageIndex - 2);
  const toLayer = Math.min(state.map.layers.length - 1, state.stageIndex + 7);
  const layers = state.map.layers.slice(fromLayer, toLayer + 1);
  const laneY = lane => h * [0.22, 0.5, 0.78][lane];
  const layerX = layer => 30 + ((layer - fromLayer) / Math.max(1, toLayer - fromLayer)) * (w - 60);
  const coordOf = node => ({ x: layerX(node.layer), y: laneY(node.lane) });
  const visited = new Set(state.visitedNodeIds || []);
  const reachable = new Set(reachableNextNodes().map(n => n.id));
  mapNodeCoords = [];
  window.__mapNodeCoords = mapNodeCoords;

  // Edges first, chosen path highlighted.
  for (const layer of layers) {
    for (const node of layer) {
      const a = coordOf(node);
      for (const nextId of node.next || []) {
        const nextNode = mapNodeById(state.map, nextId);
        if (!nextNode || nextNode.layer > toLayer) continue;
        const b = coordOf(nextNode);
        const onPath = visited.has(node.id) && (visited.has(nextId) || nextId === state.selectedNodeId);
        const isChoice = node.id === state.currentNodeId && reachable.has(nextId);
        ctx.save();
        ctx.strokeStyle = onPath ? '#5fd4a8' : isChoice ? 'rgba(245,200,91,0.9)' : 'rgba(255,255,255,0.16)';
        ctx.lineWidth = onPath || isChoice ? 2.5 : 1.5;
        ctx.setLineDash(onPath ? [] : [4, 5]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) / 2, a.y, b.x, b.y); ctx.stroke();
        ctx.restore();
      }
    }
  }

  const icons = { normal: '⚔', elite: '★', event: '?', rest: '🏮', shop: '💎', boss: '♛' };
  const colors = { normal: '#738d9c', elite: '#f09b38', event: '#f5c85b', rest: '#8ef2cb', shop: '#7cc7ff', boss: '#e8566d' };
  for (const layer of layers) {
    for (const node of layer) {
      const { x, y } = coordOf(node);
      const isCurrent = node.id === state.currentNodeId;
      const isSelected = node.id === state.selectedNodeId && state.phase === 'prep';
      const isReachable = reachable.has(node.id);
      const r = node.type === 'boss' ? 22 : (isReachable || isSelected ? 19 : 15);
      mapNodeCoords.push({ node, x, y, r: isReachable ? r + 14 : r + 6 });
      if (isCurrent || isSelected) {
        const g = ctx.createRadialGradient(x, y, 4, x, y, r + 11);
        g.addColorStop(0, isSelected ? 'rgba(245,200,91,0.65)' : 'rgba(244,114,182,0.65)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r + 11, 0, Math.PI * 2); ctx.fill();
      }
      if (isReachable && !isSelected) {
        ctx.save();
        ctx.strokeStyle = 'rgba(245,200,91,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = visited.has(node.id) ? '#285947' : isCurrent ? '#db2777' : isReachable ? '#3a2f14' : '#1b2633';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isSelected ? '#f5c85b' : colors[node.type] || '#738d9c';
      ctx.lineWidth = isSelected || isReachable ? 3 : 2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(icons[node.type] || '⚔', x, y + 0.5);
      if (isReachable || isSelected) {
        ctx.font = '700 11px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillText(`💀${node.mobCount} 💎${node.stones}`, x, y + r + 12);
      }
    }
  }
  // Phase separators (scenario): a line before each boss layer.
  if (currentMode() === 'scenario') {
    ctx.save(); ctx.strokeStyle = 'rgba(232,86,109,0.35)'; ctx.setLineDash([2, 6]);
    for (const bossLayer of [9, 19, 29]) {
      if (bossLayer < fromLayer || bossLayer > toLayer) continue;
      const x = layerX(bossLayer) - 14;
      ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x, h - 8); ctx.stroke();
    }
    ctx.restore();
  }
}

/* ================= PREP PHASE & MERGE ================= */

function enterPrepPhase() {
  state.phase = 'prep';
  const cleared = encounterFor();
  const clearedLayer = state.stageIndex;
  if (state.currentNodeId && !(state.visitedNodeIds || []).includes(state.currentNodeId)) {
    state.visitedNodeIds = [...(state.visitedNodeIds || []), state.currentNodeId];
  }
  state.stageIndex++;
  ensureMapLayers(state.stageIndex);
  state.healUsed = false;
  state.battleRoute = 'std';

  if (cleared.type === 'elite') {
    state.relicChoices = shuffle(RELIC_DEFS.filter(r => !hasRelic(r.id))).slice(0, 2);
    state.relicTaken = state.relicChoices.length === 0;
    if (state.relicTaken) state.stones += 40;
  } else { state.relicChoices = []; state.relicTaken = true; }

  state.cardRewardChoices = pickCardRewardIds(Math.random, clearedLayer);
  state.cardRewardTaken = false;
  state.cardRewardRerolled = false;
  state.cardRewardLayer = clearedLayer;

  // The next node is chosen on the map from the nodes this node connects
  // to; default to the first reachable one so the run can always proceed.
  const nextNodes = reachableNextNodes();
  state.selectedNodeId = nextNodes.length ? nextNodes[0].id : null;
  state.routeChoice = 'std'; undoStack = [];

  // Story beats land after each phase boss (layers 9 and 19).
  state.storyStageKey = null;
  if (currentMode() === 'scenario' && clearedLayer === 9) state.storyStageKey = 2;
  if (currentMode() === 'scenario' && clearedLayer === 19) state.storyStageKey = 5;
  state.storyResolvedText = '';

  prepStep = 'event'; prepTab = 'deck';
  showScreen('prep'); renderPrep();
}


function renderPrep() {

  drawNodeMap();

  const t = T(), s = state.stats, st = t.stats;

  document.getElementById('prep-stones').textContent = state.stones;

  document.getElementById('prep-summary-bar').innerHTML =

    `<span class="sum-chip">${st.hp} <strong>${Math.ceil(state.hp)}/${s.maxHp}</strong></span>` +

    `<span class="sum-chip">${st.atk} <strong>${s.atk}</strong></span>` +

    `<span class="sum-chip">${st.aspd} <strong>${s.aspd.toFixed(2)} (+${Math.round((s.aspd - 1) * 100)}%)</strong></span>` +

    `<span class="sum-chip">${st.def} <strong>${s.def}</strong></span>` +
    `<span class="sum-chip">${st.crit} <strong>${s.crit}%</strong></span>` +
    `<span class="sum-chip">${st.critDmg} <strong>+${s.critDmg}%</strong></span>` +
    `<span class="sum-chip">${st.ls} <strong>${s.ls}%</strong></span>` +
    `<span class="sum-chip">${st.evade} <strong>${s.evade}%</strong></span>` +
    `<span class="sum-chip">${st.thorns} <strong>${s.thorns}</strong></span>` +
    `<span class="sum-chip">${st.pierce} <strong>${s.pierce}%</strong></span>` +
    `<span class="sum-chip">${st.maxKi} <strong>${s.maxKi}</strong></span>` +
    `<span class="sum-chip">${st.magic} <strong>${s.magic}</strong></span>`;




  // Stat Build Synergies strip

  const synEl = document.getElementById('prep-synergies');

  if (synEl) {

    const sy = t.synLabels;

    synEl.innerHTML =

      `<span class="syn-badge ${s.atk >= 30 ? 'on' : ''}">${s.atk >= 30 ? '✦ ' : ''}${sy.atk}</span>` +

      `<span class="syn-badge ${s.maxHp >= 220 ? 'on' : ''}">${s.maxHp >= 220 ? '✦ ' : ''}${sy.maxHp}</span>` +

      `<span class="syn-badge ${s.def >= 10 ? 'on' : ''}">${s.def >= 10 ? '✦ ' : ''}${sy.def}</span>` +

      `<span class="syn-badge ${s.evade >= 25 ? 'on' : ''}">${s.evade >= 25 ? '✦ ' : ''}${sy.aspd}</span>`;


  }


  const nextEnc = encounterFor();

  const tag = nextEnc.type === 'elite' ? ` [${t.tags.elite}]` : nextEnc.type === 'boss' ? ` [${t.tags.boss}]` : '';

  const tacticKey = nextEnc.type === 'boss' ? 'boss' : nextEnc.type === 'elite' ? 'elite' : 'swarm';

  const ruleText = modeRuleText();
  document.getElementById('prep-sub').innerHTML = `${t.prepPrefix} · <span>${stageLabel()}${tag}</span>` +
    (ruleText ? `<span class="tactic-tag">◈ ${ruleText}</span>` : '');


  // Map path choice: tap a reachable node directly on the map.
  // Only a one-line summary of the selected node is shown below it.
  const nodeInfo = document.getElementById('route-node-info');
  if (nodeInfo) {
    const sel = reachableNextNodes().find(n => n.id === state.selectedNodeId) || reachableNextNodes()[0];
    nodeInfo.textContent = sel
      ? `${t.mapPickHint} · ${t.nodeTypes[sel.type]} · 💀${sel.mobCount} · ${t.combos[sel.combo]} · 💎${sel.stones}${sel.type === 'elite' ? ' · ' + t.nodeEliteBonus : sel.type === 'rest' ? ' · ' + t.nodeRestBonus : ''}`
      : t.mapPickHint;
  }

  // Card reward: pick 1 of 3 to add to the deck (or skip for stones).
  // This is the deckbuilding step after every cleared stage.
  const cardRewardSec = document.getElementById('sec-card-reward');
  const hasCardReward = Boolean(state.cardRewardChoices && state.cardRewardChoices.length > 0 && !state.cardRewardTaken);
  if (cardRewardSec) {
    document.getElementById('card-reward-title').textContent = t.cardRewardHead;
    document.getElementById('card-reward-sub').textContent = t.cardRewardSub;
    const skipBtn = document.getElementById('btn-card-reward-skip');
    skipBtn.textContent = t.cardRewardSkip(CARD_REWARD_SKIP_STONES);
    skipBtn.onclick = () => {
      if (state.cardRewardTaken) return;
      AudioEngine.init(); pushUndo();
      state.cardRewardTaken = true;
      state.stones += CARD_REWARD_SKIP_STONES;
      AudioEngine.playCard(1); renderPrep();
    };
    const rerollBtn = document.getElementById('btn-card-reward-reroll');
    if (rerollBtn) {
      const rerolled = Boolean(state.cardRewardRerolled);
      rerollBtn.textContent = rerolled ? t.cardRewardRerolled : t.cardRewardReroll(CARD_REWARD_REROLL_COST);
      rerollBtn.disabled = !hasCardReward || rerolled || state.stones < CARD_REWARD_REROLL_COST;
      rerollBtn.onclick = () => {
        if (state.cardRewardTaken || state.cardRewardRerolled || state.stones < CARD_REWARD_REROLL_COST) return;
        AudioEngine.init();
        // No pushUndo here on purpose: undoing a reroll would restore the
        // stones and the unused flag, letting the player reroll for free
        // until a desired set appears. Undo after picking a card still
        // returns to this rerolled set with the cost already paid.
        state.stones -= CARD_REWARD_REROLL_COST;
        state.cardRewardRerolled = true;
        const layer = Number.isFinite(state.cardRewardLayer) ? state.cardRewardLayer : Math.max(0, state.stageIndex - 1);
        const prevKey = [...state.cardRewardChoices].sort().join(',');
        let next = pickCardRewardIds(Math.random, layer);
        for (let tries = 0; tries < 20 && [...next].sort().join(',') === prevKey; tries++) {
          next = pickCardRewardIds(Math.random, layer);
        }
        state.cardRewardChoices = next;
        AudioEngine.playCard(1);
        showToast(t.toastCardRewardRerolled);
        renderPrep();
      };
    }
    const grid = document.getElementById('card-reward-grid');
    grid.innerHTML = hasCardReward ? state.cardRewardChoices.map((defId, i) => {
      const owned = state.deck.filter(c => c.defId === defId && cardTier(c) === 1).length;
      return `<div class="reward-slot">${buildCardHTML({ defId, tier: 1 }, { playable: true, attr: `data-card-reward-idx="${i}" role="button" tabindex="0"` })}<button class="btn reward-add-btn" data-card-reward-add="${i}">${t.addCardBtn}${owned ? ` · ×${owned}` : ''}</button></div>`;
    }).join('') : '';
    grid.querySelectorAll('[data-card-reward-idx], [data-card-reward-add]').forEach(el => {
      el.addEventListener('click', () => {
        const i = parseInt(el.getAttribute('data-card-reward-idx') || el.getAttribute('data-card-reward-add'), 10);
        const defId = state.cardRewardChoices[i];
        if (!defId || state.cardRewardTaken) return;
        AudioEngine.init(); pushUndo();
        state.deck.push(makeCard(defId));
        state.cardRewardTaken = true;
        AudioEngine.playMerge();
        showToast(t.toastCardAdded(t.cards[defId].name));
        renderPrep();
      });
    });
  }

  // Story event

  const storySec = document.getElementById('sec-story');

  if (state.storyStageKey && t.story[state.storyStageKey]) {

    const ev = t.story[state.storyStageKey];

    storySec.style.display = 'block';

    document.getElementById('story-title').textContent = ev.title;

    document.getElementById('story-vignette').textContent = ev.vignette;

    const bodyEl = document.getElementById('story-body');

    if (state.storyResolvedText) {

      bodyEl.innerHTML = `<div class="story-result">✨ ${state.storyResolvedText}</div>`;

    } else {

      bodyEl.innerHTML = `<div class="story-choices">` + ev.choices.slice(0, 2).map((ch, i) => {

        const ok = true;

        return `<button class="story-choice-btn" data-story-idx="${i}" ${ok ? '' : 'disabled'}>

          <span class="sc-title">${ch.l}</span>

          <span class="sc-eff">${ch.e}${ok ? '' : t.insufficient}</span>

        </button>`;

      }).join('') + `</div>`;

      bodyEl.querySelectorAll('[data-story-idx]').forEach(btn => {

        btn.addEventListener('click', () => {

          AudioEngine.init();

          const i = parseInt(btn.getAttribute('data-story-idx'), 10);

          if (state.storyResolvedText) return;

          pushUndo();
          state.storyResolvedText = applyStoryChoice(state.storyStageKey, i);

          AudioEngine.playMerge(); renderPrep();

        });

      });

    }

  } else storySec.style.display = 'none';


  // Relics

  const relicSec = document.getElementById('sec-relic');

  if (state.relicChoices.length > 0 && !state.relicTaken) {

    relicSec.style.display = 'block';

    const rg = document.getElementById('relic-grid');

    rg.innerHTML = state.relicChoices.map((r, i) => {

      const info = t.relics[r.id];

      return `<button class="relic-card" data-relic-idx="${i}"><div class="relic-icon">${r.icon}</div><div><div class="relic-name">${info.name}</div><div class="relic-desc">${info.desc}</div></div></button>`;

    }).join('');

    rg.querySelectorAll('[data-relic-idx]').forEach(btn => {

      btn.addEventListener('click', () => {

        AudioEngine.init();

        const r = state.relicChoices[parseInt(btn.getAttribute('data-relic-idx'), 10)];

        if (!r) return;

        pushUndo();
        state.relics.push(r); if (r.onAcquire) r.onAcquire(state);

        state.relicTaken = true; AudioEngine.playMerge(); renderPrep();

      });

    });

  } else relicSec.style.display = 'none';


  const healBtn = document.getElementById('btn-shop-heal');

  healBtn.disabled = state.healUsed || state.stones < 20 || state.hp >= state.stats.maxHp;

  healBtn.textContent = state.healUsed ? t.healedBtn : t.healBtn;


  // Deck Status Panel

  document.getElementById('ui-deck-head').textContent = t.deckHead(state.deck.length);

  const grouped = {};

  state.deck.forEach(c => { const k = c.defId + ':' + cardTier(c); if (!grouped[k]) grouped[k] = []; grouped[k].push(c); });

  const keys = Object.keys(grouped).sort((a, b) => {
    const [da, ta] = a.split(':'), [db, tb] = b.split(':');
    return t.cards[da].name.localeCompare(t.cards[db].name) || Number(ta) - Number(tb);
  });


  // Toggle calm Step A (Reward Focus) vs Step B (3-Tab Hub)

  const hasStory = Boolean(state.storyStageKey && t.story[state.storyStageKey] && !state.storyResolvedText);

  const hasRelic = Boolean(state.relicChoices.length > 0 && !state.relicTaken);

  if (prepStep === 'event' && !hasCardReward && !hasStory && !hasRelic) prepStep = 'hub';


  const rewardWrap = document.getElementById('prep-step-event');

  const hubWrap = document.getElementById('prep-step-hub');

  if (prepStep === 'event') {

    rewardWrap.style.display = 'flex';

    hubWrap.style.display = 'none';

    if (cardRewardSec) cardRewardSec.style.display = hasCardReward ? 'block' : 'none';

    document.getElementById('sec-relic').style.display = (!hasCardReward && hasRelic) ? 'block' : 'none';

    document.getElementById('sec-story').style.display = (!hasCardReward && !hasRelic && hasStory) ? 'block' : 'none';


  } else {

    rewardWrap.style.display = 'none';

    hubWrap.style.display = 'flex';

    ['deck', 'route'].forEach(tk => {

      document.getElementById('tab-panel-' + tk).classList.toggle('active', tk === prepTab);

    });

    requestAnimationFrame(() => drawNodeMap());

  }


  const listEl = document.getElementById('deck-status-list');

  const hintEl = document.getElementById('deck-build-hint');
  if (hintEl) hintEl.textContent = t.deckBuildHint;

  listEl.innerHTML = keys.map(k => {

    const list = grouped[k], rep = list[0], def = effectiveCardDef(rep), ct = t.cards[rep.defId];
    const tier = cardTier(rep);
    const canMerge = list.length >= CARD_MERGE_COUNT && tier < CARD_MAX_TIER;
    const canRemove = state.deck.length > DECK_MIN_SIZE && state.stones >= CARD_REMOVE_COST;

    return `<div class="deck-row ${canMerge ? 'can-merge' : ''}">

      <div class="deck-row-left">

        <span class="cat-dot" style="background:${def.color};"></span>

        <div class="deck-row-info">

          <div class="deck-row-name">${ct.name}${tier > 1 ? ' ' + t.tierStars(tier) : ''}</div>

          <div class="deck-row-sub kind-${def.kind}">${cardValueText(def)}</div>
          <div class="deck-row-desc">${ct.desc || ''}</div>

        </div>

      </div>

      <div class="deck-row-right">

        <span class="count-pill">×${list.length}</span>
        ${canMerge ? `<button class="btn-merge" data-merge-key="${k}">${t.mergeCardBtn}</button>` : ''}
        <button class="btn-purge" data-remove-key="${k}" ${canRemove ? '' : 'disabled'} title="${state.deck.length <= DECK_MIN_SIZE ? t.deckMinNote(DECK_MIN_SIZE) : ''}">${t.removeCardBtn(CARD_REMOVE_COST)}</button>

      </div>

    </div>`;

  }).join('');

  listEl.querySelectorAll('[data-merge-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [defId, tierStr] = btn.getAttribute('data-merge-key').split(':');
      const tier = Number(tierStr);
      const idxs = state.deck.map((c, i) => (c.defId === defId && cardTier(c) === tier) ? i : -1).filter(i => i >= 0);
      if (idxs.length < CARD_MERGE_COUNT || tier >= CARD_MAX_TIER) return;
      AudioEngine.init(); pushUndo();
      idxs.slice(0, CARD_MERGE_COUNT).sort((a, b) => b - a).forEach(i => state.deck.splice(i, 1));
      state.deck.push(makeCard(defId, tier + 1));
      AudioEngine.playMerge();
      showToast(t.toastCardMerged(t.cards[defId].name, t.tierStars(tier + 1)));
      renderPrep();
    });
  });
  listEl.querySelectorAll('[data-remove-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [defId, tierStr] = btn.getAttribute('data-remove-key').split(':');
      const tier = Number(tierStr);
      const idx = state.deck.findIndex(c => c.defId === defId && cardTier(c) === tier);
      if (idx < 0 || state.deck.length <= DECK_MIN_SIZE || state.stones < CARD_REMOVE_COST) return;
      AudioEngine.init(); pushUndo();
      state.deck.splice(idx, 1);
      state.stones -= CARD_REMOVE_COST;
      AudioEngine.playCard(1);
      showToast(t.toastCardRemoved(t.cards[defId].name));
      renderPrep();
    });
  });

  updateUndoButtons();

}


function showEndScreen(won) {

  state.phase = 'end'; state.lastWon = won;

  const t = T(), mode = currentMode();

  const title = document.getElementById('end-title');

  title.textContent = won ? (mode === 'abyss' ? t.abyssWinTitle : t.endWinTitle) : t.endLossTitle;

  title.className = 'end-title ' + (won ? 'win' : 'loss');

  let sub, epilogue = won ? t.endWinEpilogue : t.endLossEpilogue;
  if (mode === 'endless') {
    let best = 0;
    try {
      best = Number(localStorage.getItem('rootwood_endless_best') || 0);
      if (state.stageIndex + 1 > best) {
        best = state.stageIndex + 1;
        localStorage.setItem('rootwood_endless_best', String(best));
      }
    } catch (e) {}
    sub = t.endlessEndSub(state.stageIndex + 1);
    epilogue = t.endlessBest(best);
  } else if (mode === 'abyss') {
    sub = won ? t.abyssWinSub : t.endLossSub(state.stageIndex + 1, t.abyssStage(state.stageIndex + 1));
  } else {
    sub = won ? t.endWinSub : t.endLossSub(state.stageIndex + 1,
      t.encounters[tierForLayer('scenario', state.stageIndex)]);
    if (won && !abyssUnlocked()) {
      try { localStorage.setItem('rootwood_abyss_unlocked', '1'); } catch (e) {}
      epilogue += ' ' + t.abyssUnlockedMsg;
    }
  }
  document.getElementById('end-sub').textContent = sub;

  document.getElementById('end-epilogue').textContent = epilogue;

  const g = state.grown, eg = t.endGrown;

  document.getElementById('end-stats').innerHTML =

    `<div class="end-stat"><div class="k">${eg.atk}</div><div class="v">+${g.atk}</div></div>` +

    `<div class="end-stat"><div class="k">${eg.aspd}</div><div class="v">+${Math.round(g.aspd * 100)}%</div></div>` +

    `<div class="end-stat"><div class="k">${eg.def}</div><div class="v">+${g.def}</div></div>` +

    `<div class="end-stat"><div class="k">${eg.maxHp}</div><div class="v">+${g.maxHp}</div></div>`;



  const topCards = [...state.deck];

  document.getElementById('end-cards').innerHTML = topCards.map(c => buildCardHTML(c)).join('');

  document.getElementById('end-meta').textContent = t.endMeta(state.deck.length, state.relics.length);

  showScreen('end');

}


/* ================= TITLE CANVAS & LIFECYCLE ================= */

const titleCanvas = document.getElementById('title-canvas');

const tCtx = titleCanvas.getContext('2d');

let titleTime = 0;

let tW = 800, tH = 450;

function resizeTitleCanvas() {

  const parent = titleCanvas.parentElement;

  if (!parent) return;

  tW = Math.max(300, parent.clientWidth || window.innerWidth);

  tH = Math.max(200, parent.clientHeight || window.innerHeight);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  titleCanvas.width = Math.floor(tW * dpr); titleCanvas.height = Math.floor(tH * dpr);

  tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

}

function titleLoop() {

  if (!document.hidden && document.getElementById('screen-title').classList.contains('active')) {

    titleTime += 0.016;

    drawBiomeBg(tCtx, tW, tH, titleTime, 0);

  }

  requestAnimationFrame(titleLoop);

}


function tryLockLandscape() {

  try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {}

}

function closePrologueAndStart(event) {

  if (event) event.stopPropagation();

  const modal = document.getElementById('prologue-modal');

  if (!modal.classList.contains('active')) return;

  modal.classList.remove('active');

  tryLockLandscape(); AudioEngine.init(); AudioEngine.playCard(2); newRun();

}


document.querySelectorAll('.lang-btn').forEach(btn => {

  btn.addEventListener('click', () => { AudioEngine.init(); setLang(btn.getAttribute('data-lang')); });

});

document.querySelectorAll('[data-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    const m = btn.getAttribute('data-mode');
    if (m === 'abyss' && !abyssUnlocked()) { showToast(T().abyssLocked, 2200); return; }
    AudioEngine.init(); AudioEngine.playCard(1);
    selectedMode = m; renderModeSelect();
  });
});
document.getElementById('btn-start').addEventListener('click', () => {
  AudioEngine.init(); AudioEngine.playCard(2);
  if (selectedMode === 'scenario') document.getElementById('prologue-modal').classList.add('active');
  else { tryLockLandscape(); newRun(selectedMode); }
});

document.getElementById('btn-prologue-go').addEventListener('click', closePrologueAndStart);

document.getElementById('btn-prologue-skip').addEventListener('click', closePrologueAndStart);

document.getElementById('prologue-modal').addEventListener('click', e => { if (e.target.id === 'prologue-modal') closePrologueAndStart(); });

document.getElementById('btn-restart').addEventListener('click', () => { AudioEngine.init(); AudioEngine.playCard(2); newRun(currentMode()); });
document.getElementById('btn-to-title').addEventListener('click', () => {
  AudioEngine.init(); AudioEngine.playCard(1);
  state = null; renderModeSelect(); showScreen('title');
});

document.getElementById('btn-deck-setup-confirm').addEventListener('click', () => { if (state.deck.length === 0) { renderDeckSetup(); return; } AudioEngine.init(); AudioEngine.playCard(2); tryLockLandscape(); state.deckSetupConfirmed = true; startBattle(); });

['btn-mute', 'btn-prep-mute', 'btn-title-mute'].forEach(id => {

  document.getElementById(id).addEventListener('click', () => { AudioEngine.init(); AudioEngine.toggleMute(); });

});

document.getElementById('btn-speed').addEventListener('click', () => {

  battleSpeed = battleSpeed === 1 ? 1.6 : 1;

  document.getElementById('btn-speed').textContent = battleSpeed === 1 ? '1x' : '1.6x';

});

document.getElementById('btn-ki-draw').addEventListener('click', () => { AudioEngine.init(); kiDraw(); });
document.getElementById('btn-pause').addEventListener('click', () => { AudioEngine.init(); togglePause(); });
document.getElementById('btn-undo-battle').addEventListener('click', () => { AudioEngine.init(); undoLast(); });
document.getElementById('btn-undo-prep').addEventListener('click', () => { AudioEngine.init(); undoLast(); });



document.getElementById('btn-to-route').addEventListener('click', () => {
  AudioEngine.init(); AudioEngine.playCard(1);
  prepTab = 'route';
  renderPrep();
});
document.getElementById('btn-back-deck').addEventListener('click', () => {
  AudioEngine.init(); AudioEngine.playCard(1);
  prepTab = 'deck';
  renderPrep();
});


document.getElementById('map-canvas').addEventListener('click', e => {
  if (!state || state.phase !== 'prep') return;
  const rect = e.target.getBoundingClientRect();
  let x, y;
  if (document.documentElement.classList.contains('force-landscape')) {
    // App is CSS-rotated 90deg: screen point -> canvas-local point.
    const W = rect.height, H = rect.width;
    x = W / 2 + (e.clientY - (rect.top + rect.height / 2));
    y = H / 2 - (e.clientX - (rect.left + rect.width / 2));
  } else {
    x = e.clientX - rect.left; y = e.clientY - rect.top;
  }
  const hit = mapNodeCoords.find(c => Math.hypot(c.x - x, c.y - y) <= c.r);
  if (hit && reachableNextNodes().some(n => n.id === hit.node.id)) {
    AudioEngine.init(); AudioEngine.playCard(1);
    state.selectedNodeId = hit.node.id;
    prepTab = 'route';
    renderPrep();
  }
});

document.getElementById('btn-next-battle').addEventListener('click', () => {

  AudioEngine.init();

  state.battleRoute = state.routeChoice || 'std';

  startBattle();

});

document.getElementById('btn-shop-heal').addEventListener('click', () => {

  AudioEngine.init();

  if (state.healUsed || state.stones < 20 || state.hp >= state.stats.maxHp) return;

  pushUndo();
  state.stones -= 20; state.healUsed = true;

  state.hp = Math.min(state.stats.maxHp, state.hp + Math.round(state.stats.maxHp * 0.2));

  AudioEngine.playStatUp(); showToast(T().toastHeal); renderPrep();

});




// YouTube Playables visibilitychange auto-pause/resume

document.addEventListener('visibilitychange', () => {

  if (document.hidden) {

    if (AudioEngine.ctx && AudioEngine.ctx.state === 'running') {

      AudioEngine.ctx.suspend().catch(() => {});

    }

  } else {

    lastTime = performance.now();

    if (AudioEngine.ctx && AudioEngine.ctx.state === 'suspended' && !AudioEngine.muted) {

      AudioEngine.ctx.resume().catch(() => {});

    }

  }

});


window.addEventListener('keydown', e => {

  if (e.key === 'm' || e.key === 'M') { AudioEngine.init(); AudioEngine.toggleMute(); return; }

  if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); undoLast(); return; }

  if (e.key === 'Escape') {

    if (document.getElementById('prologue-modal').classList.contains('active')) closePrologueAndStart();

    return;

  }

  if (!state) return;

  if (state.phase === 'battle' && ['1', '2', '3', '4', '5'].includes(e.key)) {

    AudioEngine.init(); playHandCard(Number(e.key) - 1);

  }

});

window.addEventListener('resize', () => {

  applyOrientationMode();

});

if (window.visualViewport) {

  window.visualViewport.addEventListener('resize', applyOrientationMode);

  window.visualViewport.addEventListener('scroll', applyOrientationMode);

}

window.addEventListener('orientationchange', () => {

  setTimeout(applyOrientationMode, 120);

});

let booted = false;
function boot() {
  if (booted) return;
  booted = true;
  applyStaticI18N();
  applyOrientationMode();
  titleLoop();
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
window.addEventListener('load', boot);

})();
