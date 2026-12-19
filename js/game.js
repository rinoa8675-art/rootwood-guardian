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

      const enc = ENCOUNTERS[state.stageIndex];

      const tag = enc.type === 'elite' ? ` [${T().tags.elite}]` : enc.type === 'boss' ? ` [${T().tags.boss}]` : '';

      document.getElementById('stage-banner').textContent = `${state.stageIndex + 1} / ${ENCOUNTERS.length} · ${T().encounters[state.stageIndex]}${tag}`;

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

  document.getElementById('ui-prologue-lbl').textContent = t.prologueLbl;

  document.getElementById('ui-prologue-lines').innerHTML = t.prologueLines;

  document.getElementById('btn-prologue-go').textContent = t.prologueGo;

  document.getElementById('btn-prologue-skip').textContent = t.prologueSkip;

  document.getElementById('ui-merge-lbl').textContent = t.mergeLbl;

  document.getElementById('btn-merge-close').textContent = t.confirm;

  document.getElementById('ui-relic-head').textContent = t.relicHead;

  document.getElementById('ui-reward-head').textContent = t.rewardHead;

  document.getElementById('ui-shop-head').textContent = t.shopHead;

  document.getElementById('btn-next-battle').textContent = t.nextBtn;

  document.getElementById('btn-skip-reward').textContent = t.skipReward;

  document.getElementById('tab-lbl-deck').textContent = t.tabDeck;

  document.getElementById('tab-lbl-shop').textContent = t.tabShop;

  document.getElementById('tab-lbl-route').textContent = t.tabRoute;

  document.getElementById('ui-end-top').textContent = t.endTopCards;

  document.getElementById('btn-restart').textContent = t.restartBtn;


  document.getElementById('map-legend').innerHTML =

    `<div class="legend-item"><span class="legend-dot" style="background:#5fd4a8;"></span>${t.tags.battle}</div>` +

    `<div class="legend-item"><span class="legend-dot" style="background:#f5c85b;"></span>${t.tags.event}</div>` +

    `<div class="legend-item"><span class="legend-dot" style="background:#f09b38;"></span>${t.tags.elite}</div>` +

    `<div class="legend-item"><span class="legend-dot" style="background:#e8566d;"></span>${t.tags.boss}</div>` +

    `<div class="legend-item"><span class="legend-dot" style="background:#f472b6;"></span>${t.tags.current}</div>`;


  document.getElementById('deck-sort-bar').innerHTML =

    `<button class="sort-pill ${deckSortMode === 'merge' ? 'active' : ''}" data-sort="merge">${t.sortMerge}</button>` +

    `<button class="sort-pill ${deckSortMode === 'tier' ? 'active' : ''}" data-sort="tier">${t.sortTier}</button>` +

    `<button class="sort-pill ${deckSortMode === 'name' ? 'active' : ''}" data-sort="name">${t.sortName}</button>`;

  document.querySelectorAll('#deck-sort-bar .sort-pill').forEach(btn => {

    btn.addEventListener('click', () => {

      deckSortMode = btn.getAttribute('data-sort');

      if (state && state.phase === 'prep') renderPrep();

    });

  });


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

  const shouldForce = vpH > vpW && vpW <= 900;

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

let impactBursts = [], auraRings = [], windStreaks = [], afterimages = [], speedLines = [], dustPuffs = [];

let hitShake = 0, hitStop = 0, heroLunge = 0, heroHurt = 0, heroDodge = 0, heroCritPose = 0;
let heroAttack = { t: 999, dur: 0.58, hitAt: 0.30, crit: false };
let pendingHits = [];
const ENEMY_ATTACK_DUR = 0.66;
const ENEMY_ATTACK_HIT_AT = 0.34;
const DEATH_DUR = 1.05;

let noirVignette = 0, impactFrame = 0, prevBiome = 0, biomeFade = 1, lastBiome = 0;

let inkPetals = [];

let scarfPts = Array.from({length: 6}, () => ({x: 0, y: 0}));

let prepStep = 'reward', prepTab = 'deck';

let shakeDirX = 0, shakeDirY = 0;

let worldScroll = 0, scrollSpeed = 14;

let loreTimerId = null, uxToastTimer = null;

let deckSortMode = 'merge';


function makeCard(defId, tier = 1) { return { uid: 'c' + (uidCounter++), defId, tier }; }

function starterDeckById(id) {
  return STARTER_DECKS.find(d => d.id === id) || null;
}

function buildStarterDeck(id) {
  const deck = starterDeckById(id);
  if (!deck) return [];
  return deck.recipe.flatMap(item =>
    Array.from({ length: item.count }, () => makeCard(item.defId, item.tier))
  );
}

function starterDeckText() {
  const t = T();
  const deck = starterDeckById(state && state.starterDeckId) || STARTER_DECKS[0];
  const total = deck.recipe.reduce((sum, item) => sum + item.count, 0);
  const list = deck.recipe
    .map(item => `${t.cards[item.defId].name} ${starsText(item.tier)}×${item.count}`)
    .join(' · ');
  return t.starterDeck(t.deckTypes[deck.id].name, total, list);
}

function starsText(tier) { return '★'.repeat(tier); }

function hasRelic(id) { return state && state.relics.some(r => r.id === id); }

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

function newRun() {

  uidCounter = 1;

  state = {

    phase: 'deck-setup', deckSetupConfirmed: false, starterDeckId: null, stageIndex: 0, stones: 25, lastWon: false,

    stats: { atk: 12, aspd: 0.72, def: 2, maxHp: 110, crit: 10, ls: 0 },

    grown: { atk: 0, aspd: 0, def: 0, maxHp: 0 },

    hp: 110, shield: 0, thorns: 0, critDmgBonus: 0,

    ki: BALANCE.startKi, maxKi: BALANCE.maxKi, kiRegen: BALANCE.kiRegen, battleTime: 0, cardsPlayedThisBattle: 0, enrageWarned: false,

    heroAtkTimer: 0, heroAnim: 0,

    deck: [],

    drawPile: [], hand: [], discardPile: [],

    enemies: [], relics: [], mergesCount: 0, purgedCount: 0, purgedThisPrep: false, routeChoice: 'std', heroAtkCount: 0,

    battleActive: false, waveCleared: false, burnTickTimer: 0,

    rewardCards: [], rewardTaken: false,

    relicChoices: [], relicTaken: false,

    shopCards: [], shopHealed: false,

    storyStageKey: null, storyResolvedText: '',

    statPulse: {}

  };

  particles = []; floaters = []; slashArcs = [];

  impactBursts = []; auraRings = []; windStreaks = []; afterimages = []; speedLines = []; dustPuffs = [];

  heroDodge = 0; heroCritPose = 0; shakeDirX = 0; shakeDirY = 0; noirVignette = 0; impactFrame = 0; inkPetals = [];

  showDeckSetup();

}


function deckStatusText() {
  const t = T();
  const selected = starterDeckById(state.starterDeckId);
  const name = selected ? t.deckTypes[selected.id].name : t.deckNone;
  return t.deckFlow(name, state.deck.length, state.drawPile.length, state.hand.length, state.discardPile.length);
}

function renderDeckSetup() {
  if (!state) return;
  const t = T();
  const selected = starterDeckById(state.starterDeckId);
  document.getElementById('deck-setup-title').textContent = t.deckSetupTitle;
  document.getElementById('deck-status-bar').textContent = deckStatusText();
  const confirmBtn = document.getElementById('btn-deck-setup-confirm');
  confirmBtn.textContent = selected ? t.deckSetupConfirm : t.deckSetupPickFirst;
  confirmBtn.disabled = !selected;
  document.getElementById('deck-setup-grid').innerHTML = STARTER_DECKS.map(deck => {
    const info = t.deckTypes[deck.id];
    const chips = deck.recipe.map(item =>
      `<span class="deck-chip"><span class="deck-chip-icon">${CARD_ICONS[item.defId]}</span>${t.cards[item.defId].name} ×${item.count}</span>`
    ).join('');
    return `<button type="button" class="deck-type-card${state.starterDeckId === deck.id ? ' selected' : ''}" data-deck-id="${deck.id}" aria-pressed="${state.starterDeckId === deck.id}">
      <span class="deck-type-name">${info.name}${state.starterDeckId === deck.id ? ' ✓' : ''}</span>
      <span class="deck-chip-row">${chips}</span>
    </button>`;
  }).join('');
  // Card descriptions live in their own panel BELOW the deck choices,
  // one row per card type, so nothing overlaps the deck panels.
  const detail = document.getElementById('deck-card-detail');
  if (detail) {
    detail.innerHTML = selected
      ? selected.recipe.map(item => {
          const c = t.cards[item.defId];
          return `<div class="deck-detail-row">
            <span class="deck-detail-icon">${CARD_ICONS[item.defId]}</span>
            <span class="deck-detail-name">${c.name} ×${item.count}</span>
            <span class="deck-detail-cost">${t.deckDetailCost(CARD_DEFS[item.defId].cost)}</span>
            <span class="deck-detail-desc">${c.d[item.tier - 1]} · ${c.s[item.tier - 1]}</span>
          </div>`;
        }).join('')
      : `<div class="deck-detail-empty">${t.deckDetailPick}</div>`;
  }
  document.querySelectorAll('.deck-type-card').forEach(el => {
    el.addEventListener('click', () => {
      state.starterDeckId = el.dataset.deckId;
      state.deck = buildStarterDeck(state.starterDeckId);
      state.drawPile = [...state.deck]; state.hand = []; state.discardPile = [];
      AudioEngine.init(); AudioEngine.playCard(1);
      renderDeckSetup();
    });
  });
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
  const label = document.getElementById('ki-label');
  const fill = document.getElementById('ki-fill');
  const miniFill = document.getElementById('ki-mini-fill');
  const miniPct = document.getElementById('ki-mini-pct');
  if (label) label.textContent = `${T().ki} ${Math.floor(state.ki)} / ${state.maxKi}`;
  if (fill) fill.style.width = `${kiPct}%`;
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

    row('def', 'sbar-armor', st.def, `${s.def}`) +

    row('atk', 'sbar-atk', st.atk, `${s.atk}`) +

    row('aspd', 'sbar-spd', st.aspd, `+${Math.round((s.aspd / 0.72 - 1) * 100)}%`);


  document.getElementById('battle-relics').innerHTML = state.relics.map(r => {

    const info = T().relics[r.id];

    return `<div class="relic-mini" title="${info.name}: ${info.desc}">${r.icon}</div>`;

  }).join('');

  document.getElementById('skull-hp').textContent = getAliveEnemies().reduce((acc, e) => acc + Math.ceil(e.hp), 0);

}


function buildCardHTML(card, opts = {}) {

  const def = CARD_DEFS[card.defId];

  const ct = T().cards[card.defId];

  const rKey = def.rarity || 'common';

  const classes = ['game-card', `tier-${card.tier}`, `ctype-${def.id}`, `rarity-${rKey}`];

  if (opts.playable) classes.push('playable');

  if (opts.unplayable) classes.push('unplayable');

  if (opts.mergeReady) classes.push('merge-ready');

  const hotkey = opts.hotkey ? `<span class="card-hotkey">${opts.hotkey}</span>` : '';

  const ladder = opts.showLadder ? `<div class="card-tier-ladder">${ct.lad}</div>` : '';

  return `

    <div class="${classes.join(' ')}" ${opts.attr || ''}>

      <div class="card-head">

        <div class="card-title-wrap">

          <span class="card-name">${ct.name}</span>

          <span class="card-stars">${starsText(card.tier)}</span>

        </div>

        <div class="card-cost">${def.cost}</div>

      </div>

      <div class="card-art">${CARD_ICONS[def.id]}</div>

      <div class="card-body">

        <div class="card-desc">${ct.d[card.tier - 1]}</div>

        <div class="card-stat">${ct.s[card.tier - 1]}</div>

        <div style="margin-top:1px;"><span class="rarity-pill">${T().rarity[rKey]}</span></div>

        ${ladder}

      </div>

      ${hotkey}

    </div>

  `;

}


function ownershipBadgeHTML(card) {

  const t = T();

  if (card.tier >= 3) return `<div class="own-badge none">${t.ownMax}</div>`;

  const cnt = countCards(card.defId, card.tier);

  const st = starsText(card.tier), nxt = starsText(card.tier + 1);

  if (cnt >= 2) return `<div class="own-badge complete">${t.ownComplete(cnt, st, nxt)}</div>`;

  if (cnt === 1) return `<div class="own-badge one">${t.ownOne(st)}</div>`;

  return `<div class="own-badge none">${t.ownNone}</div>`;

}


/* ================= BATTLE LOOP ================= */

function startBattle() {

  // The first battle of every run must pass through the starter-deck screen,
  // including when the prologue is skipped or the player retries.
  if (state.stageIndex === 0 && !state.deckSetupConfirmed) {

    showDeckSetup();

    return;

  }

  const enc = ENCOUNTERS[state.stageIndex];

  state.phase = 'battle';

  state.battleActive = true;

  state.waveCleared = false;

  state.shield = hasRelic('heartwood') ? 28 : 0;

  state.thorns = 0; state.critDmgBonus = 0;

  state.ki = Math.min(state.maxKi, BALANCE.startKi);
  state.battleTime = 0; state.cardsPlayedThisBattle = 0; state.enrageWarned = false;

  showScreen('battle');

  resizeBattleCanvas();

  resetScarf();

  renderKi();

  state.heroAtkTimer = 0; state.burnTickTimer = 0;

  heroLunge = 0; heroHurt = 0; heroDodge = 0; heroCritPose = 0; hitStop = 0; scrollSpeed = 72;
  heroAttack = { t: 999, dur: 0.58, hitAt: 0.30, crit: false }; pendingHits = [];


  const hpScale = 1 + state.stageIndex * BALANCE.enemyHpScale;

  const atkScale = 1 + state.stageIndex * BALANCE.enemyAtkScale;

  const heroAnchorX = bW * 0.36;


  state.heroPoison = 0; state.heroCurseTimer = 0;

  state.enemies = pickEncounterEnemies(enc, state.stageIndex).map((ek, idx) => {

    const a = ENEMY_ARCHETYPES[ek];

    const maxHp = Math.round(a.hp * (a.kind === 'boss' ? 1 + state.stageIndex * BALANCE.bossHpScale : hpScale));

    // Tight, consistent melee distance relative to the hero across all screen widths

    const stopOffset = (a.kind === 'boss' ? 92 : 68) + idx * 52;

    const targetX = Math.min(bW - 56, heroAnchorX + stopOffset);

    const spawnX = Math.min(bW - 36, targetX + 86 + idx * 28);

    return {

      id: 'e' + idx, kind: a.kind, role: a.role, behavior: a.behavior, sprite: a.sprite, tint: a.tint || 0, motion: a.motion || 'stalk', reward: a.reward || 0,

      maxHp, hp: maxHp,

      atk: Math.round(a.atk * (a.kind === 'boss' ? 1 + state.stageIndex * BALANCE.bossAtkScale : atkScale)),

      aspd: a.aspd, def: a.def, size: a.size,

      xPos: spawnX, stopOffset,

      marchSpeed: a.kind === 'boss' ? 165 : a.behavior === 'swift' ? 300 : a.role === 'tank' ? 175 : 220, knockback: 0,
      shieldHp: a.behavior === 'shield' ? Math.round(maxHp * 0.22) : 0, attackCount: 0, regenTimer: 0, rewardClaimed: false,

      atkTimer: Math.random() * 0.35, burn: hasRelic('ember') ? 4 : 0,

      lunge: 0, hurt: 0, attackAnim: 0, attackT: 999, vel: 0, gaitPhase: Math.random() * Math.PI * 2, stepMark: 0, deathTimer: 0, marching: false, animTime: Math.random() * 10, bobOffset: Math.random() * Math.PI * 2, dead: false

    };

  });


  state.drawPile = shuffle([...state.deck]);

  state.hand = []; state.discardPile = [];

  drawCards(HAND_SIZE);


  const tag = enc.type === 'elite' ? ` [${T().tags.elite}]` : enc.type === 'boss' ? ` [${T().tags.boss}]` : '';

  document.getElementById('battle-stones').textContent = state.stones;

  document.getElementById('stage-banner').textContent = `${state.stageIndex + 1} / ${ENCOUNTERS.length} · ${T().encounters[state.stageIndex]}${tag}`;

  document.getElementById('wave-toast').classList.remove('show');

  document.getElementById('lore-quote-bar').classList.remove('show');


  const lead = state.enemies.find(e => T().bossLore[e.kind]);

  if (lead) showLoreQuote(T().enemies[lead.kind], T().bossLore[lead.kind].appear, 4400);


  showScreen('battle');

  renderBattleStats();

  renderHand();

  lastTime = performance.now();

  if (animFrameId) cancelAnimationFrame(animFrameId);

  animFrameId = requestAnimationFrame(battleLoop);

}


function drawCards(count) {

  for (let i = 0; i < count; i++) {

    if (state.hand.length >= HAND_SIZE) break;

    if (state.drawPile.length === 0) {

      if (state.discardPile.length === 0) break;

      state.drawPile = shuffle([...state.discardPile]);

      state.discardPile = [];

    }

    state.hand.push(state.drawPile.pop());

  }

}


function renderHand() {

  const row = document.getElementById('hand-row');

  if (!row || !state) return;

  row.innerHTML = state.hand.map((card, i) => {

    const def = CARD_DEFS[card.defId];

    const canPlay = state.battleActive && !state.waveCleared && state.ki >= def.cost;

    return buildCardHTML(card, { playable: canPlay, unplayable: !canPlay, hotkey: i + 1, attr: `data-hand-idx="${i}"` });

  }).join('');

  row.querySelectorAll('[data-hand-idx]').forEach(el => {

    el.addEventListener('click', () => { AudioEngine.init(); playHandCard(parseInt(el.getAttribute('data-hand-idx'), 10)); });

  });

  const t = T();
  document.getElementById('draw-count').textContent = `${t.drawPile} ${state.drawPile.length}`;
  document.getElementById('hand-count').textContent = `${t.hand} ${state.hand.length}`;
  document.getElementById('discard-count').textContent = `${t.discard} ${state.discardPile.length}`;
  document.getElementById('deck-flow').textContent =
    deckStatusText();

}


function getAliveEnemies() { return state.enemies.filter(e => !e.dead && e.hp > 0); }


function applyStatBoost(rawStatObj) {

  if (!rawStatObj) return;

  // Anti-stall: after the first growthFullCards plays of a battle, permanent
  // gains shrink, so dragging a fight out cannot out-grow a fast clear.
  const late = (state.cardsPlayedThisBattle || 0) > BALANCE.growthFullCards;
  const mult = late ? BALANCE.growthLateMult : 1;
  const statObj = {};
  for (const k of Object.keys(rawStatObj)) {
    statObj[k] = k === 'aspd'
      ? +(rawStatObj[k] * mult).toFixed(2)
      : Math.max(mult < 1 ? 1 : 0, Math.round(rawStatObj[k] * mult));
  }

  const keys = [], pos = getHeroPos(), st = T().stats;

  if (statObj.atk) { state.stats.atk += statObj.atk; state.grown.atk += statObj.atk; keys.push('atk'); spawnFloater(pos.x, pos.y - 54, `${st.atk} +${statObj.atk}`, '#ffe394', 11); }

  if (statObj.aspd) { state.stats.aspd = +(state.stats.aspd + statObj.aspd).toFixed(2); state.grown.aspd = +(state.grown.aspd + statObj.aspd).toFixed(2); keys.push('aspd'); spawnFloater(pos.x + 10, pos.y - 68, `${st.aspd} +${Math.round(statObj.aspd / 0.72 * 100)}%`, '#8ef2cb', 10.5); }

  if (statObj.def) { state.stats.def += statObj.def; state.grown.def += statObj.def; keys.push('def'); spawnFloater(pos.x - 8, pos.y - 58, `${st.def} +${statObj.def}`, '#a8d1f5', 10.5); }

  if (statObj.maxHp) { state.stats.maxHp += statObj.maxHp; state.grown.maxHp += statObj.maxHp; state.hp = Math.min(state.stats.maxHp, state.hp + statObj.maxHp); keys.push('hp'); spawnFloater(pos.x + 12, pos.y - 48, `${st.hp} +${statObj.maxHp}`, '#8ef2cb', 10.5); }



  if (keys.length) {

    pulseStat(keys); AudioEngine.playStatUp(); spawnBurst(pos.x, pos.y - 22, '#ffe394', 10);

    const ringCol = keys[0] === 'atk' ? '#ffe394' : keys[0] === 'aspd' ? '#6df0a8' : keys[0] === 'def' ? '#a8d1f5' : '#8ef2cb';

    auraRings.push({ x: pos.x, y: pos.y - 2, r: 10, maxR: 34, color: ringCol, life: 1.0 });

    auraRings.push({ x: pos.x, y: pos.y - 14, r: 7, maxR: 28, color: '#fff8de', life: 0.85 });

  }

}


function playHandCard(idx) {

  if (!state.battleActive || state.waveCleared) return;

  const card = state.hand[idx];

  if (!card) return;

  const def = CARD_DEFS[card.defId];

  if (state.ki < def.cost) return;

  const td = def.tiers[card.tier];

  state.ki -= def.cost;

  state.hand.splice(idx, 1);

  state.discardPile.push(card);

  AudioEngine.playCard(def.cost);


  const hpPos = getHeroPos();

  spawnBurst(hpPos.x, hpPos.y - 28, card.tier === 3 ? '#f5c85b' : card.tier === 2 ? '#79f2be' : '#f4f1ea', 12);


  if (td.shield) { state.shield += td.shield; pulseStat(['shd']); spawnFloater(hpPos.x, hpPos.y - 52, `${T().stats.shd} +${td.shield}`, '#ebd45c', 14); }

  if (td.thorns) state.thorns += td.thorns;

  if (td.heal) { state.hp = Math.min(state.stats.maxHp, state.hp + td.heal); spawnFloater(hpPos.x - 12, hpPos.y - 44, `+${td.heal}`, '#6df0a8', 15); }

  if (td.gainKi) { state.ki = Math.min(state.maxKi, state.ki + td.gainKi); spawnFloater(hpPos.x + 22, hpPos.y - 46, `${T().ki} +${td.gainKi}`, '#8ef2cb', 13); }

  if (td.critDmgBonus) state.critDmgBonus += td.critDmgBonus;


  if (td.dmgMult && getAliveEnemies().length > 0) {
    const hits = td.hits || 1;
    startHeroAttack(() => {
      for (let h = 0; h < hits; h++) {
        const applyHit = () => {
          const targets = td.aoe ? getAliveEnemies() : [getAliveEnemies()[0]].filter(Boolean);
          targets.forEach(e => {
            const isCrit = td.forceCrit || (Math.random() * 100 < Math.min(100, state.stats.crit));
            const raw = state.stats.atk * td.dmgMult * (isCrit ? (1.75 + state.critDmgBonus) : 1.0);
            dealDamageToEnemy(e, Math.max(1, Math.round(raw - (td.pierce ? e.def * 0.35 : e.def))), isCrit, td.burn || 0, td.drainRatio || 0, td.aoe);
          });
          renderBattleStats(); checkBattleEnd();
        };
        if (h === 0) applyHit(); else scheduleHit(h * 0.13, applyHit);
      }
    }, { crit: !!td.forceCrit });
  }

  if (td.shockwave) {
    startHeroAttack(() => {
      getAliveEnemies().forEach(e => dealDamageToEnemy(e, td.shockwave, false, 0, 0, true));
      renderBattleStats(); checkBattleEnd();
    });
  }


  state.cardsPlayedThisBattle = (state.cardsPlayedThisBattle || 0) + 1;
  applyStatBoost(td.stat);

  drawCards(1); renderBattleStats(); renderHand(); checkBattleEnd();

}


function dealDamageToEnemy(enemy, amount, isCrit, addBurn = 0, extraDrain = 0, isSweep = false) {

  if (enemy.dead) return;

  const ep0 = getEnemyPos(enemy);

  if (enemy.behavior === 'evasive' && !isSweep && Math.random() < 0.18) {
    spawnFloater(ep0.x, ep0.y - 44 * enemy.size, T().dodgeWord, '#8ef2cb', 12, true);
    return;
  }

  if (enemy.shieldHp > 0) {
    const absorbed = Math.min(enemy.shieldHp, amount);
    enemy.shieldHp -= absorbed; amount -= absorbed;
    spawnFloater(ep0.x + 16, ep0.y - 52 * enemy.size, `🛡-${absorbed}`, '#a8d1f5', 11);
    if (amount <= 0) { enemy.hurt = 0.6; return; }
  }

  enemy.hp = Math.max(0, enemy.hp - amount);

  enemy.hurt = 1.0;

  enemy.knockback = Math.min(14, enemy.knockback + (enemy.behavior === 'heavy' ? 2 : isCrit ? 12 : isSweep ? 9 : 7));

  const ep = getEnemyPos(enemy);


  const hitY = ep.y - 20 * enemy.size;

  slashArcs.push({ x: ep.x - 8, y: hitY, life: 1.0, crit: isCrit, sweep: isSweep || isCrit, angle: isSweep ? 0 : (-0.3 + Math.random() * 0.6) });

  impactBursts.push({ x: ep.x - 4, y: hitY, r: isCrit ? 22 : 12, color: isCrit ? '#ffe07d' : '#ffffff', tint: isCrit ? '#ff4f5e' : '#8ef2cb', rays: isCrit ? 10 : 6, life: 1.0 });

  spawnDustPuffs(ep.x, ep.y, isCrit ? 5 : 3);

  spawnFloater(ep.x + (Math.random() * 14 - 7), ep.y - 38 * enemy.size, isCrit ? `★${amount}!` : `${amount}`, isCrit ? '#ffdf6b' : '#ffffff', isCrit ? 19 : 13, isCrit);

  spawnBurst(ep.x, hitY, isCrit ? '#ffe394' : '#fff8e8', isCrit ? 15 : 8);

  spawnInkPetals(ep.x, hitY, isCrit ? 9 : 4, isCrit ? 0.6 : 0.38);

  if (isCrit) {

    heroCritPose = 1.0;


    hitStop = 0.07;

    impactFrame = 0.068;

    noirVignette = Math.min(0.68, noirVignette + 0.5);

    hitShake = Math.min(10, hitShake + 7.5);

    shakeDirX = 1; shakeDirY = -0.35;

    if (state.stats.atk >= 30) {

      state.ki = Math.min(state.maxKi, state.ki + 0.7);

    }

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

  if (lsRatio > 0 && amount > 0 && (state.hp < state.stats.maxHp)) {

    const healAmt = Math.max(1, Math.round(amount * lsRatio));

    healHero(healAmt);

    const hpPos = getHeroPos(); spawnFloater(hpPos.x - 16, hpPos.y - 40, `+${healAmt}`, '#6df0a8', 10.5);

  }

  if (isCrit && hasRelic('dagger') && state.hp < state.stats.maxHp) state.hp = Math.min(state.stats.maxHp, state.hp + 3);

  if (enemy.behavior === 'thorns' && enemy.hp > 0) {
    state.hp = Math.max(1, state.hp - 3);
    spawnFloater(getHeroPos().x, getHeroPos().y - 58, '-3 🌵', '#ff8a96', 11);
  }

  if (enemy.hp <= 0) {

    enemy.dead = true; enemy.deathTimer = DEATH_DUR;

    if (!enemy.rewardClaimed) {
      enemy.rewardClaimed = true;
      state.stones += enemy.reward || 0;
      document.getElementById('battle-stones').textContent = state.stones;
      spawnFloater(ep.x, ep.y - 64 * enemy.size, `+${enemy.reward || 0} ◆`, '#ffe394', 12, true);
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
  scheduleHit(ENEMY_ATTACK_HIT_AT, () => resolveEnemyAttack(enemy));
}

function resolveEnemyAttack(enemy) {

  if (enemy.dead || !state.battleActive) return;

  enemy.lunge = 1.0;

  const hpPos = getHeroPos();

  // Expressive Dodge/Evade chance scales naturally with Attack Speed (aspd)

  const dodgeChance = Math.min(35, Math.round(6 + Math.max(0, state.stats.aspd - 1) * 14));

  if (Math.random() * 100 < dodgeChance) {

    heroDodge = 1.0;

    for (let i = 0; i < 3; i++) {

      afterimages.push({ x: hpPos.x - i * 11, y: hpPos.y, life: 0.72 - i * 0.16 });

    }

    for (let i = 0; i < 4; i++) {

      windStreaks.push({ x: hpPos.x + 18, y: hpPos.y - 10 - i * 9, len: 28 + Math.random() * 20, vx: -155 - Math.random() * 50, life: 0.9 });

    }

    spawnDustPuffs(hpPos.x, hpPos.y, 4);

    spawnFloater(hpPos.x - 8, hpPos.y - 48, T().dodgeWord, '#8ef2cb', 13, true);

    AudioEngine.playDodge();

    if (state.stats.aspd >= 1.45 && !enemy.dead) {

      const counterDmg = Math.max(1, Math.round(state.stats.atk * 0.8));

      spawnFloater(hpPos.x + 10, hpPos.y - 62, T().counterWord, '#ffe07d', 10.5);

      dealDamageToEnemy(enemy, counterDmg, false, 0, 0, false);

      renderBattleStats(); checkBattleEnd();

    }

    return;

  }

  enemy.attackCount = (enemy.attackCount || 0) + 1;
  let behaviorMult = 1;
  if (enemy.behavior === 'burst' && enemy.attackCount % 3 === 0) behaviorMult = 1.8;
  if (enemy.behavior === 'enrage' && enemy.hp <= enemy.maxHp * 0.35) behaviorMult *= 1.45;
  behaviorMult *= battleEnrageMult();
  const effectiveAtk = enemy.atk * behaviorMult;

  const rawEnemyAtk = Math.max(1, Math.round(effectiveAtk));

  let rem = Math.max(Math.ceil(effectiveAtk * 0.4), Math.round(effectiveAtk - state.stats.def));

  const mitigated = Math.max(0, rawEnemyAtk - rem);

  let totalBlocked = mitigated;

  if (state.shield > 0) {

    const abs = Math.min(state.shield, rem);

    state.shield -= abs; rem -= abs; totalBlocked += abs; pulseStat(['shd']);

    auraRings.push({ x: hpPos.x, y: hpPos.y - 20, r: 12, maxR: 32, color: '#ebd45c', life: 0.9 });

    spawnFloater(hpPos.x + 14, hpPos.y - 44, `${T().blockWord} -${abs}`, '#ebd45c', 10.5);

  }

  if (state.stats.def >= 10 && totalBlocked > 0 && !enemy.dead) {

    const refDmg = Math.max(1, Math.round(totalBlocked * 0.5));

    dealDamageToEnemy(enemy, refDmg, false, 0, 0, false);

  }

  if (rem > 0) {

    state.hp = Math.max(0, state.hp - rem);

    heroHurt = 1.0;

    const isHeavy = enemy.role === 'boss' || enemy.behavior === 'heavy';

    hitShake = Math.min(9, hitShake + (isHeavy ? 6.5 : 3.8));

    shakeDirX = -1; shakeDirY = 0.25;

    if (isHeavy) { hitStop = 0.04; noirVignette = Math.min(0.62, noirVignette + 0.42); }

    impactBursts.push({ x: hpPos.x + 4, y: hpPos.y - 20, r: isHeavy ? 17 : 10, color: '#ff8a96', tint: '#ff4252', rays: 6, life: 0.85 });

    spawnFloater(hpPos.x - 10, hpPos.y - 40, `-${rem}`, '#ff6b7a', isHeavy ? 15 : 12.5);

    AudioEngine.playThud();

  }

  if (state.thorns > 0) dealDamageToEnemy(enemy, state.thorns, false, 0, 0, false);

  if (!enemy.dead && rem > 0) {
    if (enemy.behavior === 'venom') state.heroPoison = Math.min(12, (state.heroPoison || 0) + 2);
    if (enemy.behavior === 'drain') enemy.hp = Math.min(enemy.maxHp, enemy.hp + Math.max(2, Math.round(rem * 0.6)));
    if (enemy.behavior === 'siphon') state.ki = Math.max(0, state.ki - 0.7);
    if (enemy.behavior === 'curse') state.heroCurseTimer = 3;
  }

  renderBattleStats(); checkBattleEnd();

}


function checkBattleEnd() {

  if (!state.battleActive || state.waveCleared) return;

  if (state.hp <= 0) {

    state.battleActive = false; AudioEngine.playDefeat();

    setTimeout(() => showEndScreen(false), 650); return;

  }

  if (getAliveEnemies().length === 0) {

    state.waveCleared = true; state.battleActive = false;

    const enc = ENCOUNTERS[state.stageIndex];

    state.stones += enc.stones;

    document.getElementById('battle-stones').textContent = state.stones;

    state.hp = Math.min(state.stats.maxHp, state.hp + Math.round(state.stats.maxHp * (hasRelic('moss') ? 0.35 : 0.12)));


    const toast = document.getElementById('wave-toast');

    toast.textContent = state.stageIndex === ENCOUNTERS.length - 1 ? T().bossWin : T().waveWin(enc.stones);

    toast.classList.add('show');

    const defeated = state.enemies.find(e => T().bossLore[e.kind]);

    if (defeated) showLoreQuote(T().enemies[defeated.kind], T().bossLore[defeated.kind].defeat, 2400);

    AudioEngine.playVictory();


    setTimeout(() => {

      toast.classList.remove('show');

      if (state.stageIndex >= ENCOUNTERS.length - 1) showEndScreen(true);

      else enterPrepPhase();

    }, defeated ? 1750 : 1050);

  }

}


function battleEnrageMult() {
  const over = (state.battleTime || 0) - BALANCE.enrageStartSec;
  if (over <= 0) return 1;
  return 1 + Math.min(BALANCE.enrageCap, over * BALANCE.enragePerSec);
}

function battleLoop(ts) {

  if (state.phase !== 'battle') return;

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
      if (!state.enrageWarned && state.battleTime > BALANCE.enrageStartSec) {
        state.enrageWarned = true;
        showToast(T().enrageWarn, 2200);
      }

      const prevFloor = Math.floor(state.ki);

      state.ki = Math.min(state.maxKi, state.ki + state.kiRegen * (hasRelic('lantern') ? 1.22 : 1.0) * dt);

      if (Math.floor(state.ki) !== prevFloor) renderHand();


      state.heroCurseTimer = Math.max(0, (state.heroCurseTimer || 0) - dt);
      state.heroAtkTimer += state.stats.aspd * (state.heroCurseTimer > 0 ? 0.72 : 1) * dt;

      if (state.heroAtkTimer >= 1.0) {

        state.heroAtkTimer -= 1.0;

        const target = getAliveEnemies()[0];

        if (target) {

          state.heroAtkCount = (state.heroAtkCount || 0) + 1;

          const pierce = state.stats.atk >= 30 && state.heroAtkCount % 3 === 0;

          const isCrit = Math.random() * 100 < Math.min(100, state.stats.crit);

          const rawAtk = state.stats.atk * (pierce ? 1.4 : 1.0) * (isCrit ? (1.75 + state.critDmgBonus) : 1.0);

          const finalDmg = Math.max(1, Math.round(rawAtk - (pierce ? 0 : target.def)));

          startHeroAttack(() => {
            const liveTarget = !target.dead ? target : getAliveEnemies()[0];
            if (liveTarget) dealDamageToEnemy(liveTarget, finalDmg, isCrit, 0, 0, pierce);
            renderBattleStats(); checkBattleEnd();
          }, { crit: isCrit });

        }

      }


      let anyMarching = false;

      const heroAnchorX = bW * 0.36;

      getAliveEnemies().forEach((e, idx) => {

        const dynamicOffset = (e.kind === 'boss' ? 92 : 68) + idx * 52;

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
          spawnFloater(getHeroPos().x, getHeroPos().y - 62, `☠-${state.heroPoison}`, '#b6f09c', 12);
          state.heroPoison = Math.max(0, state.heroPoison - 1);
        }

        getAliveEnemies().forEach(e => {

          if (e.behavior === 'regen' && e.hp > 0) e.hp = Math.min(e.maxHp, e.hp + Math.max(2, Math.round(e.maxHp * 0.015)));

          if (e.burn > 0) {

            const bd = Math.max(1, Math.round(e.burn * bm));

            e.hp = Math.max(0, e.hp - bd);

            const ep = getEnemyPos(e);

            spawnFloater(ep.x, ep.y - 36 * e.size, `${bd}`, '#ff944d', 14);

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
  const rawX = (typeof e.xPos === 'number' ? e.xPos : bW * 0.52) + Math.min(14, e.knockback || 0) + atkOff;

  return { x: Math.max(bW * 0.41, Math.min(bW - 36, rawX)), y: bH * 0.885 };

}

function spawnFloater(x, y, text, color, size = 13, pop = false) { floaters.push({ x, y, text, color, size, life: 1.0, vy: pop ? -56 : -44, pop }); }

function spawnBurst(x, y, color, count = 10) {

  for (let i = 0; i < count; i++) {

    const a = Math.random() * Math.PI * 2, spd = 46 + Math.random() * 130;

    particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 20, r: 1.6 + Math.random() * 2.5, color, life: 0.55 + Math.random() * 0.4 });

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

  for (let i = floaters.length - 1; i >= 0; i--) { const f = floaters[i]; f.y += f.vy * dt; f.vy *= 0.93; f.life -= dt * 1.15; if (f.life <= 0) floaters.splice(i, 1); }

  for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 170 * dt; p.life -= dt * 1.35; if (p.life <= 0) particles.splice(i, 1); }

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

const ART_PRELOAD_PROMISE = Promise.all(
  Object.keys(ART_PATHS).map(k => new Promise(resolve => {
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

  const biome = stageIdx <= 2 ? 0 : (stageIdx <= 5 ? 1 : 2);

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
    const biome = state ? (state.stageIndex <= 2 ? 0 : state.stageIndex <= 5 ? 1 : 2) : 0;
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
    if (e.tint) ctx.filter = `hue-rotate(${e.tint}deg) saturate(1.15)`;
    const deathP = e.dead ? 1 - Math.max(0, e.deathTimer || 0) / DEATH_DUR : 0;
    const enemyPose = {
      sx, sy,
      bend: -strike * 0.15 + skew * 0.45 + (e.hurt || 0) * 0.09,
      twist: rot,
      sway: e.marching ? 0.034 : 0.012,
      gait: e.marching ? gait : at * 2.6 + ph,
      drop: deathP
    };
    drawRiggedSprite(ctx, img, x + jitter + offX, y + 4 + offY, drawW, baseH, enemyPose);
    ctx.filter = 'none'; ctx.shadowBlur = 0;
    if (flash && SIL[silKey]) {
      ctx.globalAlpha = Math.min(0.8, e.hurt * 0.85);
      drawRiggedSprite(ctx, SIL[silKey], x + jitter + offX, y + 4 + offY, drawW, baseH, enemyPose);
    }
    ctx.restore();


    if (e.dead) return;
    // HP bar cleanly positioned above sprite

    const barW = e.role === 'boss' ? 84 : 44;

    const barY = y + offY - baseH - 7;

    ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.roundRect(x - barW * 0.5, barY, barW, 5, 2.5); ctx.fill();

    ctx.fillStyle = '#e8566d'; ctx.beginPath(); ctx.roundRect(x - barW * 0.5 + 1, barY + 1, (barW - 2) * (e.hp / e.maxHp), 3, 1.5); ctx.fill();
    if (e.shieldHp > 0) { ctx.fillStyle = '#7cc7ff'; ctx.fillRect(x - barW * 0.5, barY - 3, barW * Math.min(1, e.shieldHp / (e.maxHp * 0.22)), 2); }
    ctx.font = '700 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText((T().enemies[e.kind] || e.kind), x, barY - 6);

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

  if (e.burn > 0) { ctx.fillStyle = '#ff9c54'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(`🔥 ${e.burn}`, x, by - 5); }

}


function drawBattleCanvas() {

  const t = state ? state.heroAnim : 0;

  bCtx.save();

  const sx = ((Math.random() - 0.5) * 1.6 + shakeDirX * 0.65) * hitShake;

  const sy = ((Math.random() - 0.5) * 1.6 + shakeDirY * 0.65) * hitShake;

  bCtx.translate(sx, sy);

  drawBiomeBg(bCtx, bW, bH, t, state ? state.stageIndex : 0);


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

  if (state) state.enemies.forEach(e => { const ep = getEnemyPos(e); drawEnemy(bCtx, e, ep.x, ep.y, t); });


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


  particles.forEach(p => { bCtx.globalAlpha = Math.max(0, p.life); bCtx.fillStyle = p.color; bCtx.beginPath(); bCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); bCtx.fill(); });

  bCtx.globalAlpha = 1;

  floaters.forEach(f => {

    const popScale = f.pop && f.life > 0.72 ? 1 + (f.life - 0.72) * 1.15 : 1;

    bCtx.save();

    bCtx.globalAlpha = Math.max(0, f.life);

    bCtx.translate(f.x, f.y); bCtx.scale(popScale, popScale);

    bCtx.font = `900 ${f.size}px sans-serif`; bCtx.textAlign = 'center';

    bCtx.strokeStyle = 'rgba(10,14,20,0.9)'; bCtx.lineWidth = 3; bCtx.lineJoin = 'round';

    bCtx.strokeText(f.text, 0, 0); bCtx.fillStyle = f.color; bCtx.fillText(f.text, 0, 0);

    bCtx.restore();

  });

  bCtx.globalAlpha = 1; bCtx.restore();

}


/* ================= ROUTE MAP ================= */

function drawNodeMap() {

  const canvas = document.getElementById('map-canvas');

  if (!canvas || !state) return;

  const wrap = canvas.parentElement;

  const w = Math.max(260, wrap.clientWidth), h = Math.max(120, wrap.clientHeight);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);

  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);


  const bg = ctx.createLinearGradient(0, 0, w, h);

  bg.addColorStop(0, '#21192b'); bg.addColorStop(0.5, '#121924'); bg.addColorStop(1, '#142228');

  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);


  const coords = ENCOUNTERS.map((_, i) => ({

    x: 34 + (i / (ENCOUNTERS.length - 1)) * (w - 68),

    y: h * [0.68, 0.34, 0.62, 0.30, 0.66, 0.34, 0.64, 0.34, 0.50][i]

  }));

  for (let i = 0; i < coords.length - 1; i++) {

    ctx.save();

    ctx.strokeStyle = i < state.stageIndex ? '#5fd4a8' : 'rgba(255,255,255,0.22)';

    ctx.lineWidth = 2; ctx.setLineDash([4, 5]);

    ctx.beginPath(); ctx.moveTo(coords[i].x, coords[i].y); ctx.lineTo(coords[i + 1].x, coords[i + 1].y); ctx.stroke();

    ctx.restore();

  }

  ENCOUNTERS.forEach((enc, i) => {

    const { x, y } = coords[i];

    const done = i < state.stageIndex, curr = i === state.stageIndex, r = enc.type === 'boss' ? 15 : 12;

    if (curr) {

      const g = ctx.createRadialGradient(x, y, 4, x, y, r + 10);

      g.addColorStop(0, 'rgba(244,114,182,0.65)'); g.addColorStop(1, 'rgba(244,114,182,0)');

      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r + 10, 0, Math.PI * 2); ctx.fill();

    }

    ctx.fillStyle = done ? '#285947' : curr ? '#db2777' : '#1b2633';

    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = enc.type === 'boss' ? '#e8566d' : enc.type === 'elite' ? '#f09b38' : enc.type === 'event' ? '#f5c85b' : done ? '#8ef2cb' : '#738d9c';

    ctx.lineWidth = curr ? 2.5 : 2; ctx.stroke();

    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

    ctx.fillText(enc.type === 'boss' ? '♛' : enc.type === 'elite' ? '★' : enc.type === 'event' ? '?' : (i + 1), x, y + 0.5);

  });

}


/* ================= PREP PHASE & MERGE ================= */

function countCards(defId, tier) { return state.deck.filter(c => c.defId === defId && c.tier === tier).length; }

function getMergeableGroups() {

  const map = {};

  state.deck.forEach(c => { const k = `${c.defId}_${c.tier}`; if (!map[k]) map[k] = []; map[k].push(c); });

  return Object.values(map).filter(l => l[0].tier < 3 && l.length >= 3).map(l => ({ defId: l[0].defId, tier: l[0].tier, count: l.length }));

}


function pickWeightedCardId(exclude) {

  const stage = state ? state.stageIndex : 0;

  const weights = stage <= 1

    ? { common: 44, rare: 34, epic: 16, legendary: 6 }

    : stage <= 4

      ? { common: 28, rare: 32, epic: 26, legendary: 14 }

      : { common: 18, rare: 26, epic: 32, legendary: 24 };

  const pool = CARD_IDS.filter(id => !exclude.includes(id));

  const total = pool.reduce((sum, id) => sum + weights[CARD_DEFS[id].rarity || 'common'], 0);

  let r = Math.random() * total;

  for (const id of pool) {

    r -= weights[CARD_DEFS[id].rarity || 'common'];

    if (r <= 0) return id;

  }

  return pool[pool.length - 1];

}

function pickRewardCardPool() {

  const pairs = CARD_IDS.filter(id => countCards(id, 1) >= 2);

  const chosen = [];

  if (state.stageIndex <= 1 && pairs.length > 0) chosen.push(pairs[Math.floor(Math.random() * pairs.length)]);

  while (chosen.length < 4 && chosen.length < CARD_IDS.length) chosen.push(pickWeightedCardId(chosen));

  return chosen.map(id => makeCard(id, 1));

}

function rollShopCards() {

  const picked = [];

  while (picked.length < 4 && picked.length < CARD_IDS.length) picked.push(pickWeightedCardId(picked));

  return picked.map((id, i) => {

    const rKey = CARD_DEFS[id].rarity || 'common';

    const tier = state.stageIndex >= 3 && i === 0 && Math.random() < 0.25 ? 2 : 1;

    return { card: makeCard(id, tier), cost: RARITY_COST[rKey][tier - 1], bought: false };

  });

}


function enterPrepPhase() {

  state.phase = 'prep';

  const cleared = ENCOUNTERS[state.stageIndex];

  state.stageIndex++;

  state.rewardCards = pickRewardCardPool(); state.rewardTaken = false;

  state.shopCards = rollShopCards(); state.shopHealed = false;

  if (cleared.type === 'elite') { state.relicChoices = shuffle(RELIC_DEFS.filter(r => !hasRelic(r.id))).slice(0, 3); state.relicTaken = false; }

  else { state.relicChoices = []; state.relicTaken = true; }

  state.purgedThisPrep = false; state.routeChoice = 'std';

  state.storyStageKey = T().story[state.stageIndex] ? state.stageIndex : null;

  state.storyResolvedText = '';

  prepStep = 'reward'; prepTab = 'deck';

  showScreen('prep'); renderPrep();

}


function renderPrep() {

  drawNodeMap();

  const t = T(), s = state.stats, st = t.stats;

  document.getElementById('prep-stones').textContent = state.stones;

  document.getElementById('prep-summary-bar').innerHTML =

    `<span class="sum-chip">${t.deck} <strong>${state.deck.length}</strong></span>` +

    `<span class="sum-chip">${st.hp} <strong>${Math.ceil(state.hp)}/${s.maxHp}</strong></span>` +

    `<span class="sum-chip">${st.atk} <strong>${s.atk}</strong></span>` +

    `<span class="sum-chip">${st.aspd} <strong>+${Math.round((s.aspd / 0.72 - 1) * 100)}%</strong></span>` +

    `<span class="sum-chip">${st.def} <strong>${s.def}</strong></span>` ;




  // Stat Build Synergies strip

  const synEl = document.getElementById('prep-synergies');

  if (synEl) {

    const sy = t.synLabels;

    synEl.innerHTML =

      `<span class="syn-badge ${s.atk >= 30 ? 'on' : ''}">${s.atk >= 30 ? '✦ ' : ''}${sy.atk}</span>` +

      `<span class="syn-badge ${s.maxHp >= 220 ? 'on' : ''}">${s.maxHp >= 220 ? '✦ ' : ''}${sy.maxHp}</span>` +

      `<span class="syn-badge ${s.def >= 10 ? 'on' : ''}">${s.def >= 10 ? '✦ ' : ''}${sy.def}</span>` +

      `<span class="syn-badge ${s.aspd >= 1.45 ? 'on' : ''}">${s.aspd >= 1.45 ? '✦ ' : ''}${sy.aspd}</span>`;


  }


  const nextEnc = ENCOUNTERS[state.stageIndex];

  const tag = nextEnc.type === 'elite' ? ` [${t.tags.elite}]` : nextEnc.type === 'boss' ? ` [${t.tags.boss}]` : '';

  const tacticKey = nextEnc.type === 'boss' ? 'boss' : nextEnc.type === 'elite' ? 'elite' : nextEnc.enemies.length >= 2 ? 'swarm' : (nextEnc.enemies[0] === 'turtle' ? 'tank' : 'heavy');

  document.getElementById('prep-sub').innerHTML = `${t.prepPrefix} · <span>${state.stageIndex + 1} / ${ENCOUNTERS.length} ${t.encounters[state.stageIndex]}${tag}</span><span class="tactic-tag">◈ ${t.tactics[tacticKey]}</span>`;


  // Branching 3-way route choices before final boss

  const routeBar = document.getElementById('route-choices-bar');

  if (routeBar) {

    if (state.stageIndex < ENCOUNTERS.length - 1) {

      routeBar.style.display = 'grid';

      routeBar.innerHTML = ['std', 'elite', 'shrine'].map(rk =>

        `<button class="route-btn ${state.routeChoice === rk ? 'active' : ''}" data-route="${rk}">

          <span class="rt-name">${t.routeTitle[rk]}</span>

          <span class="rt-desc">${t.routeDesc[rk]}</span>

        </button>`

      ).join('');

      routeBar.querySelectorAll('[data-route]').forEach(btn => {

        btn.addEventListener('click', () => {

          AudioEngine.init(); AudioEngine.playCard(1);

          state.routeChoice = btn.getAttribute('data-route');

          renderPrep();

        });

      });

    } else {

      routeBar.style.display = 'none';

    }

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

      bodyEl.innerHTML = `<div class="story-choices">` + ev.choices.map((ch, i) => {

        const ok = !(state.storyStageKey === 5 && i === 2) || (state.stones >= 20 && RELIC_DEFS.some(r => !hasRelic(r.id)));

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

        state.relics.push(r); if (r.onAcquire) r.onAcquire(state);

        state.relicTaken = true; AudioEngine.playMerge(); renderPrep();

      });

    });

  } else relicSec.style.display = 'none';


  // Rewards

  const rwGrid = document.getElementById('reward-grid');

  if (state.rewardTaken) {

    document.getElementById('reward-status').textContent = t.rewardTaken;

    rwGrid.innerHTML = `<div style="font-size:13px;color:var(--mint-bright);padding:12px 0;">${t.rewardDoneMsg}</div>`;

  } else {

    document.getElementById('reward-status').textContent =
      `${t.rewardPickPrompt} · ${state.stageIndex <= 1 ? t.rewardBasisEarly : t.rewardBasis}`;

    rwGrid.innerHTML = state.rewardCards.map((c, i) => {

      const isReady = c.tier < 3 && countCards(c.defId, c.tier) >= 2;

      return `<div class="reward-slot">

        ${ownershipBadgeHTML(c)}

        ${buildCardHTML(c, { playable: true, mergeReady: isReady, showLadder: true, attr: `data-reward-idx="${i}"` })}

        <button class="${isReady ? 'btn-gold' : 'btn-mint'}" style="width:100%;padding:7px 10px;font-size:12px;" data-reward-idx="${i}">${isReady ? t.pickMergeReady : t.pickFree}</button>

      </div>`;

    }).join('');

    rwGrid.querySelectorAll('[data-reward-idx]').forEach(el => {

      el.addEventListener('click', () => {

        AudioEngine.init();

        const p = state.rewardCards[parseInt(el.getAttribute('data-reward-idx'), 10)];

        if (state.rewardTaken || !p) return;

        state.deck.push(p); state.rewardTaken = true;

        const cnt = countCards(p.defId, p.tier);

        AudioEngine.playCard(CARD_DEFS[p.defId].cost);

        showToast(t.toastPick(t.cards[p.defId].name, starsText(p.tier), cnt >= 3 && p.tier < 3));

        renderPrep();

      });

    });

  }


  // Shop

  const shopGrid = document.getElementById('shop-grid');

  shopGrid.innerHTML = state.shopCards.map((item, i) => {

    const canBuy = !item.bought && state.stones >= item.cost;

    const isReady = !item.bought && item.card.tier < 3 && countCards(item.card.defId, item.card.tier) >= 2;

    return `<div class="reward-slot" style="${item.bought ? 'opacity:0.35;' : ''}">

      ${item.bought ? `<div class="own-badge none">${t.bought}</div>` : ownershipBadgeHTML(item.card)}

      ${buildCardHTML(item.card, { playable: canBuy, unplayable: !canBuy && !item.bought, mergeReady: canBuy && isReady, showLadder: true, attr: `data-shop-idx="${i}"` })}

      <button class="btn" data-shop-idx="${i}" ${canBuy ? '' : 'disabled'} style="width:100%;padding:7px 10px;font-size:12px;border-color:${canBuy ? 'rgba(245,200,91,0.7)' : 'rgba(255,255,255,0.12)'};color:${canBuy ? 'var(--gold-bright)' : 'var(--subtext)'};">${item.bought ? t.bought : t.buyBtn(item.cost)}</button>

    </div>`;

  }).join('');

  shopGrid.querySelectorAll('[data-shop-idx]').forEach(el => {

    el.addEventListener('click', () => {

      AudioEngine.init();

      const item = state.shopCards[parseInt(el.getAttribute('data-shop-idx'), 10)];

      if (!item || item.bought || state.stones < item.cost) return;

      state.stones -= item.cost; item.bought = true; state.deck.push(item.card);

      const cnt = countCards(item.card.defId, item.card.tier);

      AudioEngine.playCard(CARD_DEFS[item.card.defId].cost);

      showToast(t.toastBuy(t.cards[item.card.defId].name, starsText(item.card.tier), cnt >= 3 && item.card.tier < 3));

      renderPrep();

    });

  });


  const healBtn = document.getElementById('btn-shop-heal');

  healBtn.disabled = state.shopHealed || state.stones < 20 || state.hp >= state.stats.maxHp;

  healBtn.textContent = state.shopHealed ? t.healedBtn : t.healBtn;

  const rerollBtn = document.getElementById('btn-shop-reroll');

  rerollBtn.disabled = state.stones < 15; rerollBtn.textContent = t.rerollBtn;


  // Deck Status Panel

  document.getElementById('ui-deck-head').textContent = t.deckHead(state.deck.length);

  const grouped = {};

  state.deck.forEach(c => { const k = `${c.defId}_${c.tier}`; if (!grouped[k]) grouped[k] = []; grouped[k].push(c); });

  const keys = Object.keys(grouped).sort((a, b) => {

    const [idA, tA] = a.split('_'), [idB, tB] = b.split('_');

    const mA = Number(tA) < 3 && grouped[a].length >= 3 ? 1 : 0;

    const mB = Number(tB) < 3 && grouped[b].length >= 3 ? 1 : 0;

    if (deckSortMode === 'merge' && mA !== mB) return mB - mA;

    if (deckSortMode === 'tier' && Number(tA) !== Number(tB)) return Number(tB) - Number(tA);

    const cmp = t.cards[idA].name.localeCompare(t.cards[idB].name);

    return cmp !== 0 ? cmp : Number(tB) - Number(tA);

  });


  const mergeables = getMergeableGroups();

  const autoBtn = document.getElementById('btn-auto-merge');

  const alertBar = document.getElementById('merge-alert-bar');

  if (mergeables.length > 0) {

    alertBar.style.display = 'flex';

    document.getElementById('merge-alert-txt').textContent = t.mergeReadyCount(mergeables.length);

    autoBtn.style.display = 'inline-block';

    autoBtn.textContent = t.autoMerge(mergeables.length);

  } else {

    alertBar.style.display = 'none';

    autoBtn.style.display = 'none';

  }


  // Toggle calm Step A (Reward Focus) vs Step B (3-Tab Hub)

  const hasStory = Boolean(state.storyStageKey && t.story[state.storyStageKey] && !state.storyResolvedText);

  const hasRelic = Boolean(state.relicChoices.length > 0 && !state.relicTaken);

  const hasReward = !state.rewardTaken;

  if (prepStep === 'reward' && !hasStory && !hasRelic && !hasReward) prepStep = 'hub';


  const rewardWrap = document.getElementById('prep-step-reward');

  const hubWrap = document.getElementById('prep-step-hub');

  if (prepStep === 'reward') {

    rewardWrap.style.display = 'flex';

    hubWrap.style.display = 'none';

    document.getElementById('sec-story').style.display = hasStory ? 'block' : 'none';

    document.getElementById('sec-relic').style.display = (!hasStory && hasRelic) ? 'block' : 'none';

    document.getElementById('sec-reward').style.display = (!hasStory && !hasRelic && hasReward) ? 'block' : 'none';

  } else {

    rewardWrap.style.display = 'none';

    hubWrap.style.display = 'flex';

    document.querySelectorAll('[data-prep-tab]').forEach(btn => {

      btn.classList.toggle('active', btn.getAttribute('data-prep-tab') === prepTab);

    });

    ['deck', 'shop', 'route'].forEach(tk => {

      document.getElementById('tab-panel-' + tk).classList.toggle('active', tk === prepTab);

    });

    if (prepTab === 'route') requestAnimationFrame(() => drawNodeMap());

  }


  const ruleEl = document.getElementById('deck-rule-panel');
  if (ruleEl) {
    ruleEl.textContent = deckStatusText();
  }

  const listEl = document.getElementById('deck-status-list');

  listEl.innerHTML = keys.map(k => {

    const list = grouped[k], rep = list[0], def = CARD_DEFS[rep.defId], ct = t.cards[rep.defId];

    const canMerge = rep.tier < 3 && list.length >= 3;

    const subText = canMerge

      ? `<span style="color:var(--gold-bright);font-weight:700;">${t.mergeWhen(starsText(rep.tier + 1), ct.sh[rep.tier])}</span>`

      : (rep.tier === 3 ? `${ct.sh[2]} · ${t.maxLabel}` : `${ct.sh[rep.tier - 1]} · ${t.nextLabel(ct.sh[rep.tier])}`);

    return `<div class="deck-row ${canMerge ? 'can-merge' : ''}">

      <div class="deck-row-left">

        <span class="cat-dot" style="background:${def.color};"></span>

        <div class="deck-row-info">

          <div class="deck-row-name">${ct.name} <span style="color:${rep.tier === 3 ? '#ffd966' : rep.tier === 2 ? '#79f2be' : '#d8c2a0'};font-size:11px;">${starsText(rep.tier)}</span> <span class="rarity-pill r-badge-${def.rarity || 'common'}">${t.rarity[def.rarity || 'common']}</span></div>

          <div class="deck-row-sub">${subText}</div>

        </div>

      </div>

      <div class="deck-row-right">

        <span class="count-pill">×${list.length}</span>

        ${canMerge ? `<button class="btn-gold" style="padding:4px 8px;font-size:10.5px;" data-merge-key="${k}">${t.mergeBtn}</button>` : ''}

        ${rep.tier === 1 && !canMerge && state.deck.length > 5 && !state.purgedThisPrep

          ? `<button class="btn-purge" data-purge-id="${rep.defId}" ${state.stones >= (15 + state.purgedCount * 5) ? '' : 'disabled'}>${t.purgeBtn(15 + state.purgedCount * 5)}</button>`

          : ''}

      </div>

    </div>`;

  }).join('');

  listEl.querySelectorAll('[data-merge-key]').forEach(btn => {

    btn.addEventListener('click', () => {

      AudioEngine.init();

      const [defId, tierStr] = btn.getAttribute('data-merge-key').split('_');

      performMerge(defId, Number(tierStr), true);

    });

  });

  listEl.querySelectorAll('[data-purge-id]').forEach(btn => {

    btn.addEventListener('click', () => {

      AudioEngine.init();

      const defId = btn.getAttribute('data-purge-id');

      const cost = 15 + state.purgedCount * 5;

      if (state.purgedThisPrep || state.stones < cost || state.deck.length <= 5) return;

      const idx = state.deck.findIndex(c => c.defId === defId && c.tier === 1);

      if (idx === -1) return;

      state.deck.splice(idx, 1);

      state.stones -= cost;

      state.purgedCount++;

      state.purgedThisPrep = true;

      AudioEngine.playThud();

      showToast(t.toastPurge(t.cards[defId].name));

      renderPrep();

    });

  });

}


function performMerge(defId, tier, showModal = true) {

  if (tier >= 3) return null;

  const matches = state.deck.filter(c => c.defId === defId && c.tier === tier);

  if (matches.length < 3) return null;

  const rem = new Set(matches.slice(0, 3).map(c => c.uid));

  state.deck = state.deck.filter(c => !rem.has(c.uid));

  const up = makeCard(defId, tier + 1); state.deck.push(up); state.mergesCount++;

  if (hasRelic('souljar')) { state.stats.atk += 3; state.stats.maxHp += 10; state.hp = Math.min(state.stats.maxHp, state.hp + 10); state.grown.atk += 3; state.grown.maxHp += 10; }

  AudioEngine.playMerge();

  if (showModal) {

    const ct = T().cards[defId];

    document.getElementById('merge-modal-title').textContent = T().mergeTitle(ct.name, starsText(tier + 1));

    document.getElementById('merge-card-holder').innerHTML = buildCardHTML(up, { mergeReady: true, showLadder: true });

    document.getElementById('merge-modal-jump').innerHTML =

      `${starsText(tier)} ${ct.s[tier - 1]} → <strong style="color:var(--gold-bright);">${starsText(tier + 1)} ${ct.s[tier]}</strong><br>` +

      `<span style="font-size:12px;color:#9eb8ad;">${T().effect}: ${ct.d[tier]}</span>`;

    document.getElementById('merge-modal').classList.add('active');

  }

  renderPrep(); return up;

}


function autoMergeAll() {

  let last = null, count = 0;

  while (true) {

    const g = getMergeableGroups(); if (!g.length) break;

    last = performMerge(g[0].defId, g[0].tier, false); count++;

  }

  if (last && count > 0) {

    const ct = T().cards[last.defId];

    document.getElementById('merge-modal-title').textContent = T().mergeBatchTitle(count);

    document.getElementById('merge-card-holder').innerHTML = buildCardHTML(last, { mergeReady: true, showLadder: true });

    document.getElementById('merge-modal-jump').innerHTML =

      `${T().finalEvo}: <strong style="color:var(--gold-bright);">${ct.name} ${starsText(last.tier)}</strong><br>` +

      `<span style="font-size:12px;color:#9eb8ad;">${ct.s[last.tier - 1]} · ${ct.d[last.tier - 1]}</span>`;

    document.getElementById('merge-modal').classList.add('active');

  }

}


function showEndScreen(won) {

  state.phase = 'end'; state.lastWon = won;

  const t = T();

  const title = document.getElementById('end-title');

  title.textContent = won ? t.endWinTitle : t.endLossTitle;

  title.className = 'end-title ' + (won ? 'win' : 'loss');

  const stIdx = Math.min(state.stageIndex, ENCOUNTERS.length - 1);

  document.getElementById('end-sub').textContent = won ? t.endWinSub : t.endLossSub(stIdx + 1, t.encounters[stIdx]);

  document.getElementById('end-epilogue').textContent = won ? t.endWinEpilogue : t.endLossEpilogue;

  const g = state.grown, eg = t.endGrown;

  document.getElementById('end-stats').innerHTML =

    `<div class="end-stat"><div class="k">${eg.atk}</div><div class="v">+${g.atk}</div></div>` +

    `<div class="end-stat"><div class="k">${eg.aspd}</div><div class="v">+${Math.round(g.aspd / 0.72 * 100)}%</div></div>` +

    `<div class="end-stat"><div class="k">${eg.def}</div><div class="v">+${g.def}</div></div>` +

    `<div class="end-stat"><div class="k">${eg.maxHp}</div><div class="v">+${g.maxHp}</div></div>`;



  const topCards = [...state.deck].sort((a, b) => b.tier - a.tier).slice(0, 4);

  document.getElementById('end-cards').innerHTML = topCards.map(c => buildCardHTML(c)).join('');

  document.getElementById('end-meta').textContent = t.endMeta(state.mergesCount, state.deck.length, state.relics.length);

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

document.getElementById('btn-start').addEventListener('click', () => { AudioEngine.init(); AudioEngine.playCard(2); document.getElementById('prologue-modal').classList.add('active'); });

document.getElementById('btn-prologue-go').addEventListener('click', closePrologueAndStart);

document.getElementById('btn-prologue-skip').addEventListener('click', closePrologueAndStart);

document.getElementById('prologue-modal').addEventListener('click', e => { if (e.target.id === 'prologue-modal') closePrologueAndStart(); });

document.getElementById('btn-restart').addEventListener('click', () => { AudioEngine.init(); AudioEngine.playCard(2); newRun(); });

document.getElementById('btn-deck-setup-confirm').addEventListener('click', () => { if (!state.starterDeckId || state.deck.length === 0) { renderDeckSetup(); return; } AudioEngine.init(); AudioEngine.playCard(2); tryLockLandscape(); state.deckSetupConfirmed = true; startBattle(); });

['btn-mute', 'btn-prep-mute', 'btn-title-mute'].forEach(id => {

  document.getElementById(id).addEventListener('click', () => { AudioEngine.init(); AudioEngine.toggleMute(); });

});

document.getElementById('btn-speed').addEventListener('click', () => {

  battleSpeed = battleSpeed === 1 ? 1.6 : 1;

  document.getElementById('btn-speed').textContent = battleSpeed === 1 ? '1x' : '1.6x';

});

document.getElementById('btn-auto-merge').addEventListener('click', () => { AudioEngine.init(); autoMergeAll(); });

document.getElementById('btn-skip-reward').addEventListener('click', () => {

  AudioEngine.init(); AudioEngine.playCard(1);

  state.rewardTaken = true; prepStep = 'hub'; renderPrep();

});

document.querySelectorAll('[data-prep-tab]').forEach(btn => {

  btn.addEventListener('click', () => {

    AudioEngine.init(); AudioEngine.playCard(1);

    prepTab = btn.getAttribute('data-prep-tab');

    renderPrep();

  });

});

document.getElementById('btn-merge-close').addEventListener('click', () => { document.getElementById('merge-modal').classList.remove('active'); });

document.getElementById('btn-next-battle').addEventListener('click', () => {

  AudioEngine.init();

  if (state.stageIndex < ENCOUNTERS.length - 1) {

    if (state.routeChoice === 'shrine') {

      state.hp = Math.min(state.stats.maxHp, state.hp + Math.round(state.stats.maxHp * 0.3));

      state.stones += 12;

    } else if (state.routeChoice === 'elite') {

      state.stones += 20;

    }

  }

  startBattle();

});

document.getElementById('btn-shop-heal').addEventListener('click', () => {

  AudioEngine.init();

  if (state.shopHealed || state.stones < 20 || state.hp >= state.stats.maxHp) return;

  state.stones -= 20; state.shopHealed = true;

  state.hp = Math.min(state.stats.maxHp, state.hp + Math.round(state.stats.maxHp * 0.35));

  AudioEngine.playStatUp(); showToast(T().toastHeal); renderPrep();

});

document.getElementById('btn-shop-reroll').addEventListener('click', () => {

  AudioEngine.init();

  if (state.stones < 15) return;

  state.stones -= 15; state.shopCards = rollShopCards();

  AudioEngine.playCard(2); showToast(T().toastReroll); renderPrep();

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

  if (e.key === 'Escape') {

    document.getElementById('merge-modal').classList.remove('active');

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

window.addEventListener('load', () => {

  applyStaticI18N();

  applyOrientationMode();

  titleLoop();

});

})();
