'use strict';
// Trilingual I18N dictionary (ko / en / zh) and language state
/* ================= TRILINGUAL I18N DICTIONARY (ko / en / zh) ================= */

const I18N = {

  ko: {

    docTitle: '뿌리숲의 수호자 — 정령 덱빌딩 오토배틀러',


    subtitle: '정령 덱빌딩 오토배틀러',

    title: '뿌리숲의 수호자',

    rules: '기본 덱 6~8장 · 스테이지마다 카드 보상 · 빼기/합성',

    startBtn: '게임 시작',
    modes: { scenario: '시나리오', endless: '무한도전', abyss: '심연' },
    modeDesc: {
      scenario: '3페이즈 · 맵 경로 선택 · 페이즈당 몹 100+',
      endless: '끝없음 · 맵 경로 선택 · 10노드마다 보스',
      abyss: '20노드 · 아군 패널티 + 적 버프'
    },
    abyssLocked: '심연 🔒 시나리오 엔딩 후 열림',
    abyssUnlockedMsg: '심연 모드가 열렸습니다!',
    endlessStage: n => `무한도전 ${n}단계`,
    abyssStage: n => `심연 ${n} / 20노드`,
    enemyBuffPct: p => `적 +${p}%`,
    bossName: n => `보스 ${n}`,
    endlessBest: n => `무한도전 최고 기록: ${n}단계`,
    endlessEndSub: n => `무한도전 ${n}단계에서 쓰러졌습니다.`,
    abyssWinTitle: '심연 정복!',
    abyssWinSub: '심연 20노드를 모두 돌파했습니다.',
    toTitleBtn: '모드 선택으로',
    abyssRules: {
      kiSlow: '키 회복 -15%', tempWeak: '일시 카드 효과 -30%',
      growthWeak: '영구 상승 -30%', hpCap: '전투 시작 체력 최대 85%',
      drawPricey: '카드 뽑기 키 2배', enrageFast: '적 분노 6초부터',
      handSmall: '손패 5장', shieldWeak: '보호막 효과 -50%',
      atkWeak: '기본 공격 -15%', abyssCore: '키 회복·영구 상승 -25%'
    },

    prologueLbl: '서장 · 뿌리숲의 밤',

    prologueLines: '검은 균열이 뿌리숲의 수맥을 잠식하던 밤,<br>수호 정령들이 차례로 폭주하며 빛을 잃었다.<br>마지막 등불의 수호자는 <strong>타락한 고목의 주인</strong>을 정화하기 위해 깊은 숲으로 향한다.',

    prologueGo: '숲으로 들어가기',

    prologueSkip: '건너뛰기',

    ki: '키',

    deck: '덱',





    starterDeck: (name, total, list) => `${name} ${total}장: ${list}`,

    deckSetupKicker: '전투 시작 전 · 초기 덱 설정',

    deckSetupTitle: '랜덤 초기 덱', deckRandom: '랜덤 덱',
    deckPackInfo: '랜덤 초기팩 6~8장 · 대부분 기본 카드 · 공격·방어 최소 1장씩 · 손패 6장 · 보충은 키 10 소모',
    drawBtn: c => `키 ${c} 소모 카드 뽑기`, drawBtnFull: '손패 가득 참',
    tempNames: { damage: '피해', execute: '처형', chain: '연쇄', freeze: '빙결', poison: '독', cleanse: '해독', magic: '마법', ki: '키 충전', heal: '회복', burn: '화상', shield: '보호막', draw: '뽑기', aoe: '전체 피해', back: '후열 피해' },
    pauseBtn: '⏸ 일시정지', resumeBtn: '▶ 계속', pausedText: '일시정지 중',
    elements: { physical: '물리', fire: '화염', ice: '냉기', lightning: '번개', poison: '독' },
    weakWord: '약점!', resistWord: '저항',

    deckSetupSub: '6~8장이 랜덤으로 주어집니다. 고급 카드는 초반에 거의 안 나오고 뒤로 갈수록 나옵니다.',

    deckSetupTotal: () => '랜덤 6~8장 · 손패 6장 · 영구 / 일시',

    deckSetupCount: n => `×${n}장`,

    deckSetupConfirm: '전투 시작 →',

    deckSetupPickFirst: '전투 시작 →',
    enrageWarn: '⚠ 적이 분노합니다! 전투가 길어질수록 적 공격력 상승',
    waveHud: (w, wt, remain, total, alive, nextSec, buffPct) => `웨이브 ${w}/${wt} · 남은 몹 ${remain}/${total} · 화면 ${alive}${nextSec != null ? ` · 다음 웨이브 ${nextSec}초` : ''}${buffPct > 0 ? ` · 적 공격 +${buffPct}%` : ''}`,
    waveIncoming: (w, wt, n) => `⚠ 웨이브 ${w}/${wt} 접근 중! ${n}마리`,
    debuffHud: (poison, curse, weaken, brk) => [poison > 0 ? `☠ 독 ${poison}` : '', curse > 0 ? `🌀 저주 ${curse}초` : '', weaken > 0 ? `🔻 약화 ${weaken}초` : '', brk > 0 ? `💥 방어파괴 ${brk}초` : ''].filter(Boolean).join(' · '),




    stats: { hp: '체력', def: '보호막', atk: '공격', aspd: '속도', shd: '보호막', crit: '치명', critDmg: '치피', ls: '흡혈', evade: '회피', thorns: '가시', pierce: '관통', maxKi: '최대키', magic: '마력' },

    tags: { elite: '정예', boss: '보스', battle: '전투', event: '이벤트', current: '현재 위치' },

    prepPrefix: '정비턴',

    nextBtn: '다음 전투로 →',

    autoMerge: n => `✨ 합성 실행 (${n}건)`,

    relicHead: '🏺 정예 승리 유물 선택 (1개)',





    shopHead: '🏮 숲의 신단 상점',

    rerollBtn: '🔄 새로고침 (💎15)',

    healBtn: '💚 회복 +20% (💎20)',

    healedBtn: '💚 회복 완료',

    buyBtn: c => `💎 ${c} 구매`,

    bought: '구매 완료',

    deckHead: n => `📚 내 덱 현황 (${n}장)`,

    sortMerge: '합성 가능 우선',

    sortTier: '등급순',

    sortName: '종류순',

    pickFree: '무료 선택',

    pickMergeReady: '선택 & 합성 준비!',

    ownNone: '미보유',

    ownMax: '최고 등급',

    ownOne: st => `보유 1/3 ${st}`,

    ownComplete: (cnt, st, nxt) => `보유 ${cnt}/3 ${st} · 선택 시 ${nxt} 합성!`,

    mergeBtn: '합성',

    mergeWhen: (st, txt) => `합성 시 ${st} ${txt}`,

    maxLabel: '최고 등급',

    nextLabel: txt => `다음 ${txt}`,

    mergeLbl: '3장 합성 성공!',

    mergeTitle: (n, st) => `${n} ${st} 진화!`,

    mergeBatchTitle: c => `총 ${c}건 합성 완료!`,

    finalEvo: '최종 진화',

    effect: '효과',

    confirm: '확인',

    waveWin: s => `전투 승리! +💎${s}`,

    bossWin: '보스 정화 완료!',

    toastPick: (n, st, ready) => `「${n} ${st}」 획득!${ready ? ' (합성 가능 3/3!)' : ''}`,

    toastBuy: (n, st, ready) => `「${n} ${st}」 구매 완료${ready ? ' (합성 가능 3/3!)' : ''}`,

    toastHeal: '💚 체력을 35% 회복했습니다',

    toastReroll: '🔄 상점 목록을 새로고침했습니다',

    purgeBtn: (c) => `정제 -${c}`,

    toastPurge: (n) => `🗑 ${n} ★ 카드를 제거했습니다`,

    synLabels: { atk: '공격 30: 3타째 관통 강타', maxHp: '체력 220: 초과 회복→보호막', def: '보호막 40: 흡수 25% 반사', aspd: '회피 25%: 회피 시 반격' },

    scenarioStage: (phase, n, total, name, type) => `페이즈 ${phase} · ${n}/${total} · ${name} · ${type}`,
    nodeTypes: { normal: '⚔ 전투', elite: '★ 정예', event: '? 이벤트', rest: '🏮 휴식', shop: '💎 보물', boss: '♛ 보스' },
    combos: { swarm: '신속 무리', shieldwall: '보호막 벽+저주', venom: '독 누적', curse: '저주+키 흡수', regenThorns: '재생+가시', burst: '회피+폭발', drain: '흡혈+키 흡수', heavy: '중갑 강타' },
    nodeEliteBonus: '유물 선택', nodeRestBonus: '승리 시 체력 40% 회복',
    routeTitle: { std: '⚔ 표준 진행', elite: '★ 정예 도전', shrine: '🏮 제단 휴식' },

    routeDesc: { std: '균형 잡힌 전투 · 기본 영혼석', elite: '정예+호위 · 체력+18% 공격+12% · 유물 선택 + 영혼석+20', shrine: '체력 30% 회복 + 12 영혼석' },

    tactics: { swarm: '다수 돌진 웨이브', tank: '고방어 · 장기전', heavy: '묵직한 강타 주의', elite: '정예 · 체력/공격 대폭 강화 · 치명타 주의 · 유물 보상', boss: '보스: 고체력 · 연타' },

    counterWord: '반격!', critWord: '치명타',

    rarity: { common: '일반', rare: '희귀', epic: '영웅', legendary: '전설' },

    tabDeck: '✦ 내 덱', tabShop: '🏮 상점', tabRoute: '◈ 다음 경로',

    skipReward: '건너뛰기', undoBtn: '↩ 되돌리기', undoDone: '되돌렸습니다', mergeReadyCount: (n) => `합성 가능한 카드 ${n}종이 준비되었습니다!`, continueToHub: '정비소로 이동 →',
    cardRewardHead: '🎴 카드 보상 — 1장 골라 덱에 넣기', cardRewardSub: '같은 카드 3장이 모이면 정비 화면에서 합성할 수 있습니다', cardRewardSkip: s => `건너뛰기 (+💎${s})`, cardRewardReroll: c => `새로고침 💎${c} (1회)`, cardRewardRerolled: '새로고침 사용됨', mapPickHint: '지도에서 다음 노드를 눌러 선택', toastCardRewardRerolled: '🎴 보상 카드를 새로 뽑았습니다', deckBuildHint: '보상 카드로 덱을 키우고, 빼기로 다듬고, 같은 카드 3장으로 합성하세요', addCardBtn: '덱에 넣기', removeCardBtn: c => `빼기 💎${c}`, mergeCardBtn: '합성 3→1', tierStars: n => '★'.repeat(n), toastCardAdded: n => `🎴 「${n}」 덱에 넣었습니다`, toastCardRemoved: n => `🗑 「${n}」 덱에서 뺐습니다`, toastCardMerged: (n, st) => `✨ 「${n} ${st}」 합성 완료!`, deckMinNote: n => `덱 최소 ${n}장`,

    burnWord: '화상',

    dodgeWord: '회피!',

    blockWord: '막음',

    insufficient: ' (조건 부족)',

    endWinTitle: '숲의 정화 완료!',

    endLossTitle: '수호자의 쓰러짐',

    endWinSub: '타락한 고목의 주인을 쓰러뜨리고 뿌리숲에 평온을 되찾았습니다.',

    endLossSub: (n, name) => `${n}단계 (${name})에서 쓰러졌습니다.`,

    endWinEpilogue: '검은 균열이 아물고 맑은 수맥이 다시 흐르자, 뿌리숲의 등불마다 새로운 연두빛 싹이 돋아났다. 떠도는 수호자의 이름은 바람을 타고 오래도록 전해진다.',

    endLossEpilogue: '등불의 불빛은 깊은 안개 속에서 스러졌으나, 네가 남긴 작은 씨앗은 어둠 아래에서 다음 계절의 수호자를 기다린다.',

    endTopCards: '내 덱',

    endMeta: (d, r) => `최종 덱: ${d}장 · 보유 유물: ${r}개`,

    endGrown: { atk: '누적 공격력', aspd: '누적 속도', def: '누적 보호막', maxHp: '누적 최대체력', crit: '누적 치명타', ls: '누적 흡혈' },

    restartBtn: '다시 도전',

    encounters: ['숲의 속삭임','어두운 덤불','안개 골짜기','고대의 제단','가시 뿌리길','붉은 늪지','달빛 계곡','심연의 문턱','타락한 심장'],

    enemies: {

      goblin: '이끼 도깨비', moth: '부적 나방', toad: '뿔 두꺼비',

      wolf: '흑목 늑대', mushroom: '독안개 버섯', turtle: '철갑 거북',

      sentinel: '깨진 범종령', fox: '먹빛 여우령', boss: '타락한 고목의 주인'
,
      sproutling: '새싹 요정', dewfox: '이슬 여우', barkbeetle: '껍질 딱정벌레', lanternmoth: '등불 나방', mudfrog: '진흙 개구리', thornrat: '가시 쥐', mossgolem: '이끼 골렘', rainspirit: '빗방울 정령', rootserpent: '뿌리 뱀', stonecrab: '돌게', mistdeer: '안개 사슴', sporebat: '포자 박쥐', emberimp: '불씨 도깨비', bogwitch: '늪 마녀', ironboar: '철갑 멧돼지', graveowl: '묘지 부엉이', bloodvine: '피덩굴', ashwolf: '재빛 늑대', bellwraith: '종령 망령', swampking: '늪지 왕두꺼비', moonrabbit: '달토끼 요괴', crystalstag: '수정 사슴', nightpanther: '밤표범', plaguemoth: '역병 나방', rootknight: '뿌리 기사', inkserpent: '먹빛 뱀', frostmoth: '서리 나방', obsidianturtle: '흑요석 거북', soulharvester: '혼 수확자', thornqueen: '가시 여왕', voidfox: '공허 여우', ancienttreant: '고대 트렌트', shadowimp: '그림자 도깨비', goldbeetle: '황금 딱정벌레', windsparrow: '바람 참새', pondspirit: '연못 정령', cindertoad: '잿불 두꺼비', gloomshroom: '어둠 버섯', stormhawk: '폭풍 매', bonebell: '뼈 범종', elderroot: '장로 뿌리령'
    },

    bossLore: {

      sentinel: { appear: '금 간 범종의 울림을 멈출 자는 없다.', defeat: '…맑은 종소리가 돌아왔구나.' },

      fox: { appear: '먹빛 안개 속에서 네 불빛부터 지워주마.', defeat: '흐흥… 이번엔 네 등불이 더 짙군.' },

      boss: { appear: '깊은 뿌리의 침묵이 곧 안식이다… 내게로 스며들어라.', defeat: '오래된 어둠이… 드디어 새잎 아래 흩어지는구나…' }

    },

    cardKind: { permanent: '영구', temporary: '일시' },
    cards: {

      blade: { name: '검기', desc: '기본 공격 강화' },

      gale: { name: '질풍', desc: '공격 속도 증가' },

      iron: { name: '철갑', desc: '보호막 최대치 증가 · 재생' },

      vital: { name: '생명력', desc: '최대 체력 증가' },

      focus: { name: '응시', desc: '치명 확률 + (여사건 곱셈, 실제 표시)' },
      fang: { name: '송곳니', desc: '치명타 피해 증가' },
      leech: { name: '흡혈', desc: '평타 피해만큼 체력 흡수' },
      shade: { name: '그림자', desc: '회피 확률 + (여사건 곱셈, 실제 표시)' },
      briar: { name: '가시덩굴', desc: '맞으면 공격한 적에게 반사' },
      lance: { name: '관통창', desc: '평타가 적 방어 무시 (최대 100%)' },
      spring: { name: '샘물', desc: '최대 키 증가' },
      keen: { name: '처형', desc: '⚔물리 · 체력 가장 낮은 적 · 35% 이하면 3배' },

      drain: { name: '혼력', desc: '체력 즉시 회복' },

      flame: { name: '화염', desc: '🔥화염 · 모든 적 화상 (약점 1.5배)' },
      venom: { name: '독침', desc: '☠독 · 모든 적 중독, 매초 감소 (약점 1.5배)' },

      aegis: { name: '수호', desc: '피해 막는 막' },

      sweep: { name: '회전베기', desc: '⚔물리 · 화면의 모든 적 공격' },

      snipe: { name: '후열 저격', desc: '⚔물리 · 가장 뒤 적(원거리 우선) 공격' },

      chain: { name: '연쇄 번개', desc: '⚡번개 · 적 3명에게 튄다 (약점 1.5배)' },
      frost: { name: '서리', desc: '❄냉기 · 모든 적 정지 (초, 약점 1.5배)' },
      kiburst: { name: '키순환', desc: '키를 즉시 충전한다' },
      cleanse: { name: '해독', desc: '독·디버프 전부 해제 (합성 시 면역)' },
      magic: { name: '원소 마법', desc: '마력의 100% · 약점 1.5배로 공격' },
      manastone: { name: '마력석', desc: '마력 증가 (마법 피해)' },
      draw: { name: '뽑기', desc: '덱에서 2장 뽑는다' }

    },

    relics: {

      lantern:   { name: '옥빛 등불', desc: '전투 중 키 회복 속도 +28%' },

      heartwood: { name: '고목의 심장', desc: '전투 시작 시 보호막 +28 획득' },

      feather:   { name: '붉은 깃털', desc: '치명타 확률 +8%p' },

      souljar:   { name: '혼불 항아리', desc: '회복 카드 회복량 +50%' },

      windbell:  { name: '바람의 방울', desc: '전투마다 첫 키 뽑기 무료' },

      dagger:    { name: '피의 비수', desc: '치명타 시 체력 +3 회복' },

      ember:     { name: '불씨의 부적', desc: '화상 피해 +50%, 전투 시작 시 화상 4 부여' },

      moss:      { name: '수호수의 이끼', desc: '전투 승리 시 최대 체력 25% 추가 회복' }

    },

    story: {

      2: {

        title: '📜 깨진 석등의 잔향',

        vignette: '이끼 낀 석등 아래에서 미약한 푸른 불꽃이 흔들린다. 과거의 수호자가 남긴 흔적인 듯하다.',

        choices: [

          { l: '불씨를 거둔다', e: '영혼석 +35 획득', r: () => '석등 속에서 맑은 영혼석 35개를 건져 올렸다.' },

          { l: '등불에 손을 얹는다', e: '무작위 유물 1개 획득', r: n => `푸른 잔향이 유물 「${n}」으로 맺혔다!` }

        ]

      },

      5: {

        title: '📜 붉은 수액의 샘',

        vignette: '갈라진 뿌리 틈에서 붉게 빛나는 수액이 솟아난다. 달콤하지만 섬뜩한 기운이 감돈다.',

        choices: [

          { l: '수액을 마신다', e: '체력 -18 · 영혼석 +45', r: () => '타오르는 기운이 영혼석으로 굳었다. (영혼석 +45)' },

          { l: '병에 담아 정화한다', e: '체력 +40 회복', r: () => '맑은 이슬로 변한 수액이 상처를 감싼다. (체력 +40)' }

        ]

      },

      8: {

        title: '📜 고목의 마지막 기억',

        vignette: '타락한 심장의 문턱에서 맑은 바람이 스친다. 고목이 어둠에 잠기기 전 남긴 마지막 조각이다.',

        choices: [

          { l: '검붉은 가시를 베어낸다', e: '영혼석 +50', r: () => '베어낸 가시가 영혼석으로 흩어졌다. (영혼석 +50)' },

          { l: '뿌리의 온기를 품는다', e: '체력 완전 회복', r: () => '오래된 숲의 온기가 온몸을 가득 채웠다.' }

        ]

      }

    }

  },

  en: {

    docTitle: 'Rootwood Guardian — Spirit Deckbuilding Auto-Battler',


    subtitle: 'SPIRIT DECKBUILDING AUTO-BATTLER',

    title: 'Rootwood Guardian',

    rules: 'Random 6-8 card deck · permanent / temporary cards',

    startBtn: 'Start Run',
    modes: { scenario: 'Scenario', endless: 'Endless', abyss: 'Abyss' },
    modeDesc: {
      scenario: '3 phases · branching map · 100+ mobs per phase',
      endless: 'Endless · branching map · boss every 10 nodes',
      abyss: '20 nodes · ally penalty + enemy buff'
    },
    abyssLocked: 'Abyss 🔒 clear the scenario ending',
    abyssUnlockedMsg: 'Abyss mode unlocked!',
    endlessStage: n => `Endless stage ${n}`,
    abyssStage: n => `Abyss ${n} / 20`,
    enemyBuffPct: p => `Enemies +${p}%`,
    bossName: n => `Boss ${n}`,
    endlessBest: n => `Endless best: stage ${n}`,
    endlessEndSub: n => `You fell at endless stage ${n}.`,
    abyssWinTitle: 'Abyss Conquered!',
    abyssWinSub: 'You cleared all 20 abyss nodes.',
    toTitleBtn: 'Mode Select',
    abyssRules: {
      kiSlow: 'Ki regen -15%', tempWeak: 'Temporary cards -30%',
      growthWeak: 'Permanent gains -30%', hpCap: 'Battle start HP capped at 85%',
      drawPricey: 'Ki draw costs double', enrageFast: 'Enemy enrage from 6s',
      handSmall: 'Hand size 5', shieldWeak: 'Shield effect -50%',
      atkWeak: 'Basic attack -15%', abyssCore: 'Ki regen & permanent gains -25%'
    },

    prologueLbl: 'PROLOGUE · NIGHT OF THE ROOTWOOD',

    prologueLines: 'On the night dark fissures crept through the forest veins,<br>the guardian spirits lost their calm and faded into shadow.<br>The last lantern-bearer marches deep to purify the <strong>Corrupted Root Sovereign</strong>.',

    prologueGo: 'Enter the Forest',

    prologueSkip: 'Skip',

    ki: 'Ki',

    deck: 'Deck',





    starterDeck: (name, total, list) => `${name} (${total}): ${list}`,

    deckSetupKicker: 'Before battle · Starter deck',

    deckSetupTitle: 'Random starter deck', deckRandom: 'Random deck',
    deckPackInfo: 'Random starter pack 6-8 cards · permanent/temporary · at least 1 attack & 1 defense · hand of 6 · refill costs 10 Ki',
    drawBtn: c => `Draw · ${c} Ki`, drawBtnFull: 'Hand full',
    tempNames: { damage: 'Damage', execute: 'Execute', chain: 'Chain', freeze: 'Freeze', poison: 'Poison', cleanse: 'Cleanse', magic: 'Magic', ki: 'Ki charge', heal: 'Heal', burn: 'Burn', shield: 'Shield', draw: 'Draw', aoe: 'All-enemy damage', back: 'Back-row damage' },
    pauseBtn: '⏸ Pause', resumeBtn: '▶ Resume', pausedText: 'Paused',
    elements: { physical: 'Physical', fire: 'Fire', ice: 'Ice', lightning: 'Lightning', poison: 'Poison' },
    weakWord: 'Weak!', resistWord: 'Resist',

    deckSetupSub: 'Random 6-8 cards, mostly basic. Advanced cards appear later.',

    deckSetupTotal: () => 'Random 6-8 cards · hand of 6 · refill costs 10 Ki · permanent / temporary',

    deckSetupCount: n => `×${n}`,

    deckSetupConfirm: 'Start battle →',

    deckSetupPickFirst: 'Start battle →',
    enrageWarn: '⚠ Enemies enrage! Their attack rises the longer the battle lasts',
    waveHud: (w, wt, remain, total, alive, nextSec, buffPct) => `Wave ${w}/${wt} · Left ${remain}/${total} · On screen ${alive}${nextSec != null ? ` · Next wave ${nextSec}s` : ''}${buffPct > 0 ? ` · Enemy ATK +${buffPct}%` : ''}`,
    waveIncoming: (w, wt, n) => `⚠ Wave ${w}/${wt} incoming! ${n} mobs`,
    debuffHud: (poison, curse, weaken, brk) => [poison > 0 ? `☠ Poison ${poison}` : '', curse > 0 ? `🌀 Curse ${curse}s` : '', weaken > 0 ? `🔻 Weaken ${weaken}s` : '', brk > 0 ? `💥 Armor break ${brk}s` : ''].filter(Boolean).join(' · '),




    stats: { hp: 'HP', def: 'Shield', atk: 'ATK', aspd: 'Speed', shd: 'SHD', crit: 'CRIT', critDmg: 'CRIT DMG', ls: 'Lifesteal', evade: 'Evade', thorns: 'Thorns', pierce: 'Pierce', maxKi: 'Max Ki', magic: 'Magic' },

    tags: { elite: 'Elite', boss: 'Boss', battle: 'Battle', event: 'Event', current: 'Current' },

    prepPrefix: 'Prep',

    nextBtn: 'Next Battle →',

    autoMerge: n => `✨ Auto Merge (${n})`,

    relicHead: '🏺 Choose 1 Elite Relic',





    shopHead: '🏮 Forest Shrine Shop',

    rerollBtn: '🔄 Reroll (💎15)',

    healBtn: '💚 Heal +20% (💎20)',

    healedBtn: '💚 Healed',

    buyBtn: c => `💎 ${c} Buy`,

    bought: 'Sold',

    deckHead: n => `📚 Deck Status (${n})`,

    sortMerge: 'Merge First',

    sortTier: 'By Tier',

    sortName: 'By Name',

    pickFree: 'Pick Free',

    pickMergeReady: 'Pick & Merge Ready!',

    ownNone: 'New',

    ownMax: 'Max Tier',

    ownOne: st => `Own 1/3 ${st}`,

    ownComplete: (cnt, st, nxt) => `Own ${cnt}/3 ${st} · Ready for ${nxt}!`,

    mergeBtn: 'Merge',

    mergeWhen: (st, txt) => `→ ${st} ${txt}`,

    maxLabel: 'Max Tier',

    nextLabel: txt => `Next: ${txt}`,

    mergeLbl: '3-CARD MERGE!',

    mergeTitle: (n, st) => `${n} ${st} Evolved!`,

    mergeBatchTitle: c => `${c} Merge(s) Complete!`,

    finalEvo: 'Forged',

    effect: 'Effect',

    confirm: 'OK',

    waveWin: s => `Victory! +💎${s}`,

    bossWin: 'Sovereign Purified!',

    toastPick: (n, st, ready) => `Added ${n} ${st}${ready ? ' (3/3 Ready!)' : ''}`,

    toastBuy: (n, st, ready) => `Bought ${n} ${st}${ready ? ' (3/3 Ready!)' : ''}`,

    toastHeal: '💚 Restored 35% HP',

    toastReroll: '🔄 Shop refreshed',

    purgeBtn: (c) => `Purge -${c}`,

    toastPurge: (n) => `🗑 Purged ${n} ★`,

    synLabels: { atk: 'ATK 30: 3rd hit pierces', maxHp: 'HP 220: Overheal→Shield', def: 'Shield 40: reflect 25% absorbed', aspd: 'Evade 25%: dodge counter' },

    scenarioStage: (phase, n, total, name, type) => `Phase ${phase} · ${n}/${total} · ${name} · ${type}`,
    nodeTypes: { normal: '⚔ Battle', elite: '★ Elite', event: '? Event', rest: '🏮 Rest', shop: '💎 Treasure', boss: '♛ Boss' },
    combos: { swarm: 'Swift swarm', shieldwall: 'Shield wall + curse', venom: 'Venom stacks', curse: 'Curse + ki drain', regenThorns: 'Regen + thorns', burst: 'Evasive burst', drain: 'Drain + ki siphon', heavy: 'Heavy armor' },
    nodeEliteBonus: 'relic pick', nodeRestBonus: 'heal 40% on win',
    routeTitle: { std: '⚔ Standard Path', elite: '★ Elite Trial', shrine: '🏮 Shrine Rest' },

    routeDesc: { std: 'Balanced fight · Base Stones', elite: 'Elite+escort · HP+18% ATK+12% · Relic pick +20 Stones', shrine: 'Heal 30% HP + 12 Stones' },

    tactics: { swarm: 'Fast Swarm Wave', tank: 'High Armor Foe', heavy: 'Heavy Hits Ahead', elite: 'Elite · Much tougher · Watch crits · Relic reward', boss: 'Boss: High HP · Combo' },

    counterWord: 'COUNTER!', critWord: 'CRIT',

    rarity: { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' },

    tabDeck: '✦ My Deck', tabShop: '🏮 Shop', tabRoute: '◈ Next Path',

    skipReward: 'Skip', undoBtn: '↩ Undo', undoDone: 'Undone', mergeReadyCount: (n) => `${n} merge(s) ready!`, continueToHub: 'Open Camp →',
    cardRewardHead: '🎴 Card Reward — pick 1 to add', cardRewardSub: 'Collect 3 copies of a card to merge them in camp', cardRewardSkip: s => `Skip (+💎${s})`, cardRewardReroll: c => `Reroll 💎${c} (once)`, cardRewardRerolled: 'Reroll used', mapPickHint: 'Tap a node on the map to choose', toastCardRewardRerolled: '🎴 Reward cards rerolled', deckBuildHint: 'Grow with rewards, trim by removing, merge 3 identical cards', addCardBtn: 'Add to deck', removeCardBtn: c => `Remove 💎${c}`, mergeCardBtn: 'Merge 3→1', tierStars: n => '★'.repeat(n), toastCardAdded: n => `🎴 Added 「${n}」 to your deck`, toastCardRemoved: n => `🗑 Removed 「${n}」 from your deck`, toastCardMerged: (n, st) => `✨ Merged into 「${n} ${st}」!`, deckMinNote: n => `Deck minimum ${n}`,

    burnWord: 'Burn',

    dodgeWord: 'DODGE!',

    blockWord: 'Block',

    insufficient: ' (Unavailable)',

    endWinTitle: 'Forest Purified!',

    endLossTitle: 'Guardian Fallen',

    endWinSub: 'You purified the Corrupted Root Sovereign and restored peace.',

    endLossSub: (n, name) => `Fell at Stage ${n} (${name}).`,

    endWinEpilogue: 'As the dark fissures closed and clear water flowed once more, fresh green sprouts rose beside every lantern in the Rootwood.',

    endLossEpilogue: 'Your lantern dimmed in the deep mist, yet the small seed you left behind waits beneath the soil for the next guardian.',

    endTopCards: 'My deck',

    endMeta: (d, r) => `Deck: ${d} cards · Relics: ${r}`,

    endGrown: { atk: 'ATK Grown', aspd: 'Speed Grown', def: 'DEF Grown', maxHp: 'Max HP Grown', crit: 'CRIT Grown', ls: 'LS Grown' },

    restartBtn: 'Play Again',

    encounters: ['Whispering Pines','Dark Thicket','Misty Hollow','Ancient Altar','Thornroot Trail','Crimson Bog','Moonlit Vale','Abyssal Gate','Corrupted Heart'],

    enemies: {

      goblin: 'Moss Imp', moth: 'Talisman Moth', toad: 'Horned Toad',

      wolf: 'Blackwood Wolf', mushroom: 'Spore Cap', turtle: 'Iron Turtle',

      sentinel: 'Cracked Bell Spirit', fox: 'Ink-Fox Phantom', boss: 'Corrupted Root Sovereign'
,
      sproutling: 'Sprout Sprite', dewfox: 'Dew Fox', barkbeetle: 'Bark Beetle', lanternmoth: 'Lantern Moth', mudfrog: 'Mud Frog', thornrat: 'Thorn Rat', mossgolem: 'Moss Golem', rainspirit: 'Rain Spirit', rootserpent: 'Root Serpent', stonecrab: 'Stone Crab', mistdeer: 'Mist Deer', sporebat: 'Spore Bat', emberimp: 'Ember Imp', bogwitch: 'Bog Witch', ironboar: 'Iron Boar', graveowl: 'Grave Owl', bloodvine: 'Blood Vine', ashwolf: 'Ash Wolf', bellwraith: 'Bell Wraith', swampking: 'Swamp King Toad', moonrabbit: 'Moon Rabbit Yokai', crystalstag: 'Crystal Stag', nightpanther: 'Night Panther', plaguemoth: 'Plague Moth', rootknight: 'Root Knight', inkserpent: 'Ink Serpent', frostmoth: 'Frost Moth', obsidianturtle: 'Obsidian Turtle', soulharvester: 'Soul Harvester', thornqueen: 'Thorn Queen', voidfox: 'Void Fox', ancienttreant: 'Ancient Treant', shadowimp: 'Shadow Imp', goldbeetle: 'Gold Beetle', windsparrow: 'Wind Sparrow', pondspirit: 'Pond Spirit', cindertoad: 'Cinder Toad', gloomshroom: 'Gloom Shroom', stormhawk: 'Storm Hawk', bonebell: 'Bone Bell', elderroot: 'Elder Root Spirit'
    },

    bossLore: {

      sentinel: { appear: 'None may silence the toll of the cracked bell.', defeat: '…At last, the chime rings clear again.' },

      fox: { appear: 'Your lantern light fades first in my ink.', defeat: 'Heh… your flame burned deeper than I thought.' },

      boss: { appear: 'Deep root silence is eternal peace… yield to it.', defeat: 'The old shadow… finally scatters beneath new leaves…' }

    },

    cardKind: { permanent: 'Permanent', temporary: 'Temporary' },
    cards: {

      blade: { name: 'Blade Qi', desc: 'Stronger attacks' },

      gale: { name: 'Gale Step', desc: 'Attack faster' },

      iron: { name: 'Ironbark', desc: 'Raise shield capacity · regen' },

      vital: { name: 'Vitality', desc: 'Raise max HP' },

      focus: { name: 'Focus', desc: 'Raise crit chance' },
      fang: { name: 'Fang', desc: 'Raise crit damage' },
      leech: { name: 'Leech', desc: 'Basic attacks drain HP' },
      shade: { name: 'Shade', desc: 'Raise evade chance' },
      briar: { name: 'Briar', desc: 'Reflect damage when hit' },
      lance: { name: 'Piercing Lance', desc: 'Basic attacks ignore DEF' },
      spring: { name: 'Spring', desc: 'Raise max Ki' },
      keen: { name: 'Execute', desc: '⚔Physical · lowest-HP enemy · 3x at 35% or less' },

      drain: { name: 'Soul Vigor', desc: 'Heal HP now' },

      flame: { name: 'Lantern Fire', desc: '🔥Fire · burn all (weak 1.5x)' },
      venom: { name: 'Venom', desc: '☠Poison · poison all, decays (weak 1.5x)' },

      aegis: { name: 'Root Aegis', desc: 'Gain shield' },

      sweep: { name: 'Whirlwind', desc: 'Hit every enemy on screen' },

      snipe: { name: 'Back-row Snipe', desc: 'Hit the rearmost enemy (ranged first)' },

      chain: { name: 'Chain Lightning', desc: '⚡Lightning · jumps to 3 enemies (weak 1.5x)' },
      frost: { name: 'Frost', desc: '❄Ice · freeze all (seconds, weak 1.5x)' },
      kiburst: { name: 'Ki Surge', desc: 'Charge Ki at once' },
      cleanse: { name: 'Cleanse', desc: 'Remove poison & debuffs (merge: immunity)' },
      magic: { name: 'Elemental Magic', desc: '150% of Magic · hits weakness' },
      manastone: { name: 'Manastone', desc: 'Raise Magic (magic damage)' },
      draw: { name: 'Draw', desc: 'Draw 2 cards' }

    },

    relics: {

      lantern:   { name: 'Jade Lantern', desc: 'Ki regeneration speed +28% in battle' },

      heartwood: { name: 'Heartwood Core', desc: 'Start each battle with Shield +28' },

      feather:   { name: 'Crimson Plume', desc: 'Crit chance +8%p' },

      souljar:   { name: 'Spirit Jar', desc: 'Heal cards restore +50%' },

      windbell:  { name: 'Wind Chime', desc: 'First ki draw each battle is free' },

      dagger:    { name: 'Night Fang', desc: 'Crits heal 3 HP' },

      ember:     { name: 'Ember Charm', desc: 'Burn DMG +50%; apply 4 Burn at start' },

      moss:      { name: 'Sanctuary Moss', desc: 'Extra 25% Max HP heal after victory' }

    },

    story: {

      2: {

        title: '📜 Echo of the Cracked Lantern',

        vignette: 'A faint blue flame flickers beneath a mossy lantern, left behind by an earlier guardian.',

        choices: [

          { l: 'Gather the embers', e: 'Gain 35 Soul Stones', r: () => 'You gathered 35 luminous Soul Stones.' },

          { l: 'Touch the lantern', e: 'Gain a random relic', r: n => `The blue echo crystallized into the relic ${n}!` }

        ]

      },

      5: {

        title: '📜 Spring of Crimson Sap',

        vignette: 'Glowing red sap wells from a split root. Its scent is sweet, yet strangely fierce.',

        choices: [

          { l: 'Drink the sap', e: 'HP -18 · Soul Stones +45', r: () => 'Fierce warmth crystallized. (Soul Stones +45)' },

          { l: 'Purify in a vial', e: 'Heal 40 HP', r: () => 'Clear dew mends your wounds. (HP +40)' }

        ]

      },

      8: {

        title: '📜 Last Memory of the Ancient Tree',

        vignette: 'At the threshold of the Corrupted Heart, a gentle breeze reveals a memory before the darkness.',

        choices: [

          { l: 'Cut the dark thorns', e: 'Gain 50 Soul Stones', r: () => 'The severed thorns scatter into Soul Stones. (+50)' },

          { l: 'Embrace the root warmth', e: 'Full Heal', r: () => 'Ancient warmth restores you completely.' }

        ]

      }

    }

  },

  zh: {

    docTitle: '根林守护者 — 灵韵卡组自动战斗',


    subtitle: '灵韵卡组自动战斗',

    title: '根林守护者',

    rules: '随机6~8张卡组 · 永久卡 / 临时卡',

    startBtn: '开始游戏',
    modes: { scenario: '剧情', endless: '无尽挑战', abyss: '深渊' },
    modeDesc: {
      scenario: '3阶段 · 分支地图 · 每阶段100+敌人',
      endless: '无尽 · 分支地图 · 每10节点首领',
      abyss: '20节点 · 友军惩罚 + 敌人强化'
    },
    abyssLocked: '深渊 🔒 通关剧情后开启',
    abyssUnlockedMsg: '深渊模式已开启！',
    endlessStage: n => `无尽挑战 第${n}阶段`,
    abyssStage: n => `深渊 ${n} / 20`,
    enemyBuffPct: p => `敌人 +${p}%`,
    bossName: n => `首领 ${n}`,
    endlessBest: n => `无尽挑战最高纪录：第${n}阶段`,
    endlessEndSub: n => `倒在无尽挑战第${n}阶段。`,
    abyssWinTitle: '征服深渊！',
    abyssWinSub: '已突破深渊全部10阶段。',
    toTitleBtn: '模式选择',
    abyssRules: {
      kiSlow: '气恢复 -15%', tempWeak: '临时卡效果 -30%',
      growthWeak: '永久提升 -30%', hpCap: '战斗开始体力上限85%',
      drawPricey: '抽牌耗气翻倍', enrageFast: '敌人6秒起狂怒',
      handSmall: '手牌6张', shieldWeak: '护盾效果 -50%',
      atkWeak: '基础攻击 -15%', abyssCore: '气恢复与永久提升 -25%'
    },

    prologueLbl: '序章 · 根林之夜',

    prologueLines: '黑色裂隙侵蚀根林水脉的那一夜，<br>守护灵们接连失控，光芒黯淡。<br>最后的灯火守护者踏入深林，誓要净化<strong>堕落古木之主</strong>。',

    prologueGo: '踏入森林',

    prologueSkip: '跳过',

    ki: '气',

    deck: '牌库',





    starterDeck: (name, total, list) => `${name} ${total}张：${list}`,

    deckSetupKicker: '战斗开始前 · 初始卡组',

    deckSetupTitle: '随机初始卡组', deckRandom: '随机卡组',
    deckPackInfo: '随机初始包6~8张 · 永久/临时卡 · 攻击·防御各至少1张 · 手牌6张',
    drawBtn: c => `气 ${c} 抽牌`, drawBtnFull: '手牌已满',
    tempNames: { damage: '伤害', execute: '处决', chain: '连锁', freeze: '冰冻', poison: '毒', cleanse: '解毒', magic: '魔法', ki: '充气', heal: '回复', burn: '灼烧', shield: '护盾', draw: '抽牌', aoe: '全体伤害', back: '后排伤害' },
    pauseBtn: '⏸ 暂停', resumeBtn: '▶ 继续', pausedText: '已暂停',
    elements: { physical: '物理', fire: '火焰', ice: '冰冻', lightning: '闪电', poison: '毒' },
    weakWord: '弱点!', resistWord: '抵抗',

    deckSetupSub: '随机6~8张，多为基础卡。高级卡后期才会出现。',

    deckSetupTotal: () => '随机6~8张 · 手牌6张 · 永久 / 临时',

    deckSetupCount: n => `×${n}张`,

    deckSetupConfirm: '开始战斗 →',

    deckSetupPickFirst: '开始战斗 →',
    enrageWarn: '⚠ 敌人狂怒！战斗越久，敌人攻击力越高',
    waveHud: (w, wt, remain, total, alive, nextSec, buffPct) => `波次 ${w}/${wt} · 剩余 ${remain}/${total} · 场上 ${alive}${nextSec != null ? ` · 下一波 ${nextSec}秒` : ''}${buffPct > 0 ? ` · 敌人攻击 +${buffPct}%` : ''}`,
    waveIncoming: (w, wt, n) => `⚠ 第 ${w}/${wt} 波来袭！${n} 只`,
    debuffHud: (poison, curse, weaken, brk) => [poison > 0 ? `☠ 中毒 ${poison}` : '', curse > 0 ? `🌀 诅咒 ${curse}秒` : '', weaken > 0 ? `🔻 弱化 ${weaken}秒` : '', brk > 0 ? `💥 破甲 ${brk}秒` : ''].filter(Boolean).join(' · '),




    stats: { hp: '生命', def: '护盾', atk: '攻击', aspd: '速度', shd: '护盾', crit: '暴击', critDmg: '暴伤', ls: '吸血', evade: '闪避', thorns: '荆棘', pierce: '穿甲', maxKi: '最大气', magic: '魔力' },

    tags: { elite: '精英', boss: '首领', battle: '战斗', event: '事件', current: '当前位置' },

    prepPrefix: '整备',

    nextBtn: '下一场战斗 →',

    autoMerge: n => `✨ 一键合成 (${n}项)`,

    relicHead: '🏺 精英胜利遗物选择 (1个)',





    shopHead: '🏮 林间神龛商店',

    rerollBtn: '🔄 刷新 (💎15)',

    healBtn: '💚 回复 +20% (💎20)',

    healedBtn: '💚 已回复',

    buyBtn: c => `💎 ${c} 购买`,

    bought: '已购买',

    deckHead: n => `📚 当前卡组 (${n}张)`,

    sortMerge: '可合成优先',

    sortTier: '按星级',

    sortName: '按名称',

    pickFree: '免费选择',

    pickMergeReady: '选择并准备合成！',

    ownNone: '未拥有',

    ownMax: '最高星级',

    ownOne: st => `持有 1/3 ${st}`,

    ownComplete: (cnt, st, nxt) => `持有 ${cnt}/3 ${st} · 选后可合 ${nxt}！`,

    mergeBtn: '合成',

    mergeWhen: (st, txt) => `合成得 ${st} ${txt}`,

    maxLabel: '最高星级',

    nextLabel: txt => `下级 ${txt}`,

    mergeLbl: '3卡合成成功！',

    mergeTitle: (n, st) => `${n} ${st} 进化！`,

    mergeBatchTitle: c => `共完成 ${c} 次合成！`,

    finalEvo: '最终进化',

    effect: '效果',

    confirm: '确认',

    waveWin: s => `战斗胜利！+💎${s}`,

    bossWin: '首领已净化！',

    toastPick: (n, st, ready) => `获得「${n} ${st}」${ready ? '（可合成 3/3！）' : ''}`,

    toastBuy: (n, st, ready) => `购买「${n} ${st}」${ready ? '（可合成 3/3！）' : ''}`,

    toastHeal: '💚 已回复 35% 生命',

    toastReroll: '🔄 商店已刷新',

    purgeBtn: (c) => `精简 -${c}`,

    toastPurge: (n) => `🗑 已移除 ${n} ★`,

    synLabels: { atk: '攻击 30: 第3击穿甲', maxHp: '生命 220: 溢出转护盾', def: '护盾 40: 反弹吸收的25%', aspd: '闪避25%: 闪避反击' },

    scenarioStage: (phase, n, total, name, type) => `阶段 ${phase} · ${n}/${total} · ${name} · ${type}`,
    nodeTypes: { normal: '⚔ 战斗', elite: '★ 精英', event: '? 事件', rest: '🏮 休整', shop: '💎 宝藏', boss: '♛ 首领' },
    combos: { swarm: '疾行群', shieldwall: '护盾墙+诅咒', venom: '毒叠加', curse: '诅咒+吸气', regenThorns: '再生+荆棘', burst: '闪避爆发', drain: '吸血+吸气', heavy: '重甲强击' },
    nodeEliteBonus: '遗物选择', nodeRestBonus: '胜利回复40%生命',
    routeTitle: { std: '⚔ 标准路线', elite: '★ 精英挑战', shrine: '🏮 神龛休整' },

    routeDesc: { std: '均衡战斗 · 基础灵石', elite: '精英+护卫 · 生命+18% 攻击+12% · 遗物选择 +20灵石', shrine: '回复30%生命 + 12灵石' },

    tactics: { swarm: '多敌突袭波次', tank: '高护甲 · 持久战', heavy: '重击预警', elite: '精英 · 大幅强化 · 小心暴击 · 遗物奖励', boss: '首领：高血量·连击' },

    counterWord: '反击!', critWord: '暴击',

    rarity: { common: '普通', rare: '稀有', epic: '史诗', legendary: '传说' },

    tabDeck: '✦ 我的卡组', tabShop: '🏮 商店', tabRoute: '◈ 下一路线',

    skipReward: '跳过', undoBtn: '↩ 撤销', undoDone: '已撤销', mergeReadyCount: (n) => `有 ${n} 组卡牌可合成！`, continueToHub: '进入整备 →',
    cardRewardHead: '🎴 卡牌奖励 — 选1张加入卡组', cardRewardSub: '集齐3张相同卡牌可在整备界面合成', cardRewardSkip: s => `跳过 (+💎${s})`, cardRewardReroll: c => `刷新 💎${c}（1次）`, cardRewardRerolled: '已刷新', mapPickHint: '点击地图上的节点选择', toastCardRewardRerolled: '🎴 奖励卡牌已刷新', deckBuildHint: '用奖励扩充卡组，移除精简，3张相同卡牌合成', addCardBtn: '加入卡组', removeCardBtn: c => `移除 💎${c}`, mergeCardBtn: '合成 3→1', tierStars: n => '★'.repeat(n), toastCardAdded: n => `🎴 「${n}」已加入卡组`, toastCardRemoved: n => `🗑 「${n}」已从卡组移除`, toastCardMerged: (n, st) => `✨ 合成为「${n} ${st}」！`, deckMinNote: n => `卡组最少${n}张`,

    burnWord: '灼烧',

    dodgeWord: '闪避!',

    blockWord: '格挡',

    insufficient: '（条件不足）',

    endWinTitle: '根林净化完成！',

    endLossTitle: '守护者陨落',

    endWinSub: '你净化了堕落古木之主，根林重归宁静。',

    endLossSub: (n, name) => `倒在第 ${n} 关（${name}）。`,

    endWinEpilogue: '黑色裂隙渐渐愈合，清澈水脉再度流淌，根林的每盏灯笼旁都冒出了嫩绿新芽。',

    endLossEpilogue: '灯火虽在深雾中熄灭，但你留下的微光种子正于泥土下静候下一位守护者。',

    endTopCards: '我的卡组',

    endMeta: (d, r) => `最终卡组：${d}张 · 遗物：${r}个`,

    endGrown: { atk: '累计攻击', aspd: '累计速度', def: '累计防御', maxHp: '累计生命', crit: '累计暴击', ls: '累计吸血' },

    restartBtn: '再次挑战',

    encounters: ['林间低语','幽暗灌木','雾气山谷','古老祭坛','荆棘根道','赤红沼泽','月光溪谷','深渊门扉','堕落之心'],

    enemies: {

      goblin: '苔藓小鬼', moth: '符纸飞蛾', toad: '角蟾',

      wolf: '黑木狼', mushroom: '毒雾菇', turtle: '铁甲龟',

      sentinel: '裂钟灵', fox: '墨影狐灵', boss: '堕落古木之主'
,
      sproutling: '芽灵', dewfox: '露狐', barkbeetle: '树皮甲虫', lanternmoth: '灯蛾', mudfrog: '泥蛙', thornrat: '荆棘鼠', mossgolem: '苔藓魔像', rainspirit: '雨灵', rootserpent: '根蛇', stonecrab: '石蟹', mistdeer: '雾鹿', sporebat: '孢子蝠', emberimp: '火星小鬼', bogwitch: '沼泽巫女', ironboar: '铁甲野猪', graveowl: '墓鸮', bloodvine: '血藤', ashwolf: '灰烬狼', bellwraith: '钟灵亡魂', swampking: '沼泽蟾王', moonrabbit: '月兔妖', crystalstag: '水晶鹿', nightpanther: '夜豹', plaguemoth: '瘟疫蛾', rootknight: '根骑士', inkserpent: '墨蛇', frostmoth: '霜蛾', obsidianturtle: '黑曜龟', soulharvester: '收魂者', thornqueen: '荆棘女王', voidfox: '虚空狐', ancienttreant: '远古树人', shadowimp: '影小鬼', goldbeetle: '金甲虫', windsparrow: '风雀', pondspirit: '池灵', cindertoad: '余烬蟾', gloomshroom: '幽暗菇', stormhawk: '风暴鹰', bonebell: '骨钟', elderroot: '长老根灵'
    },

    bossLore: {

      sentinel: { appear: '无人能止住裂钟的回响。', defeat: '……清澈的钟声终于回来了。' },

      fox: { appear: '让我先吞没你在墨雾中的灯火。', defeat: '哼……这次你的光更亮呢。' },

      boss: { appear: '深根的沉寂即是永恒安息……融入我吧。', defeat: '古老的暗影……终于在新叶下散去了……' }

    },

    cardKind: { permanent: '永久', temporary: '临时' },
    cards: {

      blade: { name: '剑气', desc: '普通攻击变强' },

      gale: { name: '疾风', desc: '攻击更快' },

      iron: { name: '铁甲', desc: '提高护盾上限 · 回复' },

      vital: { name: '生机', desc: '生命上限提升' },

      focus: { name: '凝视', desc: '提高暴击率' },
      fang: { name: '獠牙', desc: '提高暴击伤害' },
      leech: { name: '吸血', desc: '普攻吸取生命' },
      shade: { name: '影步', desc: '提高闪避率' },
      briar: { name: '荆棘藤', desc: '受击时反弹伤害' },
      lance: { name: '穿甲枪', desc: '普攻无视防御' },
      spring: { name: '泉水', desc: '提高最大气' },
      keen: { name: '处决', desc: '生命最低的敌人 · 35%以下3倍' },

      drain: { name: '魂力', desc: '立即回复生命' },

      flame: { name: '灯焰', desc: '🔥火焰 · 灼烧全体（弱点1.5倍）' },
      venom: { name: '毒针', desc: '☠毒 · 中毒全体，逐秒衰减（弱点1.5倍）' },

      aegis: { name: '根护', desc: '获得抵挡伤害的护盾' },

      sweep: { name: '旋风斩', desc: '攻击场上所有敌人' },

      snipe: { name: '后排狙击', desc: '攻击最靠后的敌人（优先远程）' },

      chain: { name: '连锁闪电', desc: '闪电跳向3名敌人' },
      frost: { name: '寒霜', desc: '冻结所有敌人（秒）' },
      kiburst: { name: '气循环', desc: '立即充气' },
      cleanse: { name: '解毒', desc: '解除毒与减益（合成时免疫）' },
      magic: { name: '元素魔法', desc: '魔力的150% · 弱点属性攻击' },
      manastone: { name: '魔力石', desc: '提高魔力（魔法伤害）' },
      draw: { name: '抽牌', desc: '从牌组抽2张' }

    },

    relics: {

      lantern:   { name: '玉光灯笼', desc: '战斗中气(Ki)回复速度 +28%' },

      heartwood: { name: '古木之心', desc: '每场战斗开始获得护盾 +28' },

      feather:   { name: '赤羽', desc: '暴击率 +8%p' },

      souljar:   { name: '魂火瓮', desc: '回复卡回复量 +50%' },

      windbell:  { name: '风铃', desc: '每场战斗第一次耗气抽牌免费' },

      dagger:    { name: '夜刃', desc: '暴击回复3生命' },

      ember:     { name: '余烬符', desc: '灼烧伤害+50%，开局赋予灼烧4' },

      moss:      { name: '护树青苔', desc: '战斗胜利额外回复25%生命' }

    },

    story: {

      2: {

        title: '📜 碎灯的余响',

        vignette: '长满青苔的石灯下摇曳着微弱蓝焰，似乎是前任守护者留下的印记。',

        choices: [

          { l: '收集余烬', e: '获得 35 魂石', r: () => '从石灯中拾获了35枚清澈魂石。' },

          { l: '轻触灯笼', e: '获得随机遗物1个', r: n => `蓝色余响凝成了遗物「${n}」！` }

        ]

      },

      5: {

        title: '📜 赤色树液之泉',

        vignette: '裂开的树根缝隙涌出泛红树液，甘甜中带着一丝凌厉气息。',

        choices: [

          { l: '饮下树液', e: '生命-18 · 灵石+45', r: () => '炽热灵力凝成了灵石。（灵石+45）' },

          { l: '装瓶净化', e: '回复40生命', r: () => '清露化作护体之光。（生命+40）' }

        ]

      },

      8: {

        title: '📜 古木最后的记忆',

        vignette: '在堕落之心门前，清风吹散阴霾，露出古木沉沦前的最后碎片。',

        choices: [

          { l: '斩断黑棘', e: '灵石+50', r: () => '斩断的黑棘散作灵石。（灵石+50）' },

          { l: '拥抱根脉余温', e: '回满生命', r: () => '古老的温暖填满了全身。' }

        ]

      }

    }

  }

};


let lang = 'ko';

try {

  const saved = localStorage.getItem('rootwood_lang');

  if (saved && I18N[saved]) lang = saved;

} catch (e) {}


function T() { return I18N[lang]; }

