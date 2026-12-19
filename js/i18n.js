'use strict';
// Trilingual I18N dictionary (ko / en / zh) and language state
/* ================= TRILINGUAL I18N DICTIONARY (ko / en / zh) ================= */

const I18N = {

  ko: {

    docTitle: '뿌리숲의 수호자 — 정령 덱빌딩 오토배틀러',


    subtitle: '정령 덱빌딩 오토배틀러',

    title: '뿌리숲의 수호자',

    rules: '덱 타입 <strong>3종 중 1개</strong>를 골라 <strong>6장</strong>으로 시작해 전투마다 <strong>3장</strong>을 뽑습니다. 보상으로 1장씩 늘려 덱을 키우세요.<br>사용한 카드는 버린 카드로 가고, 덱이 비면 버린 카드를 섞어 다시 뽑습니다. <strong>기(Ki)</strong>로 카드를 사용하면 공격과 함께 <strong>영구 능력치</strong>가 누적됩니다.',

    startBtn: '게임 시작',

    prologueLbl: '서장 · 뿌리숲의 밤',

    prologueLines: '검은 균열이 뿌리숲의 수맥을 잠식하던 밤,<br>수호 정령들이 차례로 폭주하며 빛을 잃었다.<br>마지막 등불의 수호자는 <strong>타락한 고목의 주인</strong>을 정화하기 위해 깊은 숲으로 향한다.',

    prologueGo: '숲으로 들어가기',

    prologueSkip: '건너뛰기',

    ki: '기',

    deck: '덱',

    drawPile: '남은 덱',

    hand: '손패',

    discard: '버린 카드',

    deckFlow: (total, draw, hand, discard) => `전체 덱 ${total}장 = 남은 덱 ${draw} + 손패 ${hand} + 버린 카드 ${discard}`,

    starterDeck: (name, total, list) => `선택한 초기 덱 '${name}' ${total}장: ${list}`,

    deckSetupKicker: '전투 시작 전 · 초기 덱 설정',

    deckSetupTitle: '초기 덱 타입 선택',

    deckSetupSub: '6장 덱 3종 중 하나를 고르세요. 선택한 덱으로 첫 전투를 시작하고, 보상으로 1장씩 늘려 갑니다.',

    deckSetupTotal: () => '각 덱 6장 · 손패 3장 · 보상으로 1장씩 성장',

    deckSetupCount: n => `×${n}장`,

    deckSetupConfirm: '선택한 덱으로 전투 시작 →',

    deckSetupPickFirst: '덱을 먼저 선택하세요',

    deckTypes: {
      balanced: { name: '균형 수호자', tag: '공격과 방어를 고르게', pros: '장점: 어떤 적에게도 무난하고 합성 재료가 고르게 모입니다.', cons: '단점: 폭발적인 한 방은 약합니다.' },
      offense: { name: '질풍 검객', tag: '빠르게 베어 넘기기', pros: '장점: 공속·치명으로 초반 전투가 가장 빠릅니다.', cons: '단점: 방어 카드가 없어 맞으면 아프게 들어옵니다.' },
      guardian: { name: '철벽 파수꾼', tag: '버티며 체력 쌓기', pros: '장점: 보호막·회복으로 오래 버티고 후반이 단단합니다.', cons: '단점: 공격이 느려 전투가 길어집니다.' }
    },
    deckRule: (total, handSize) => `현재 덱 ${total}장 전체를 섞은 뒤 ${handSize}장을 뽑습니다. 카드 1장을 쓰면 버린 카드로 이동하고 새 카드 1장을 뽑습니다. 남은 덱이 비면 버린 카드를 섞어 덱으로 되돌립니다.`,

    rewardBasisEarly: '보상 후보 기준: 초반에는 보유 2장인 카드 1종을 합성 후보로 보장하고, 나머지는 등급 가중치로 뽑습니다. 선택한 1장만 덱에 추가됩니다.',

    rewardBasis: '보상 후보 기준: 서로 다른 카드 4종을 등급 가중치로 뽑습니다. 선택한 1장만 덱에 추가됩니다.',

    stats: { hp: '체력', def: '방어', atk: '공격', aspd: '속도', shd: '보호막' },

    tags: { elite: '정예', boss: '보스', battle: '전투', event: '이벤트', current: '현재 위치' },

    prepPrefix: '정비턴',

    nextBtn: '다음 전투로 →',

    autoMerge: n => `✨ 합성 실행 (${n}건)`,

    relicHead: '🏺 정예 승리 유물 선택 (1개)',

    rewardHead: '🎁 전투 보상 카드 (무료 1장 선택)',

    rewardPickPrompt: '보유 현황과 합성 상승폭을 비교해 무료 1장을 선택하세요',

    rewardTaken: '보상 수령 완료',

    rewardDoneMsg: '보상 카드를 덱에 추가했습니다. 우측 내 덱 현황에서 3장 합성을 확인하세요.',

    shopHead: '🏮 숲의 신단 상점',

    rerollBtn: '🔄 새로고침 (💎15)',

    healBtn: '💚 회복 +35% (💎20)',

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

    synLabels: { atk: '공격 30: 3타 관통·치명 시 기+0.7', maxHp: '체력 220: 초과 회복→보호막', def: '방어 10: 50% 반사', aspd: '속도 +100%: 회피 반격' },

    routeTitle: { std: '⚔ 표준 진행', elite: '★ 정예 도전', shrine: '🏮 제단 휴식' },

    routeDesc: { std: '균형 잡힌 전투 · 기본 영혼석', elite: '강화 적 · +20 영혼석 + 유물', shrine: '체력 30% 회복 + 12 영혼석' },

    tactics: { swarm: '다수 돌진 웨이브', tank: '고방어 · 장기전', heavy: '묵직한 강타 주의', elite: '정예 · 유물 보상', boss: '보스: 고체력 · 연타' },

    counterWord: '반격!',

    rarity: { common: '일반', rare: '희귀', epic: '영웅', legendary: '전설' },

    tabDeck: '✦ 합성 · 덱', tabShop: '🏮 상점', tabRoute: '◈ 다음 경로',

    skipReward: '건너뛰기', mergeReadyCount: (n) => `합성 가능한 카드 ${n}종이 준비되었습니다!`, continueToHub: '정비소로 이동 →',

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

    endTopCards: '최고 등급 완성 카드',

    endMeta: (m, d, r) => `총 3장 합성: ${m}회 · 최종 덱: ${d}장 · 보유 유물: ${r}개`,

    endGrown: { atk: '누적 공격력', aspd: '누적 속도', def: '누적 방어력', maxHp: '누적 최대체력', crit: '누적 치명타', ls: '누적 흡혈' },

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

    cards: {

      blade: { name: '검기', d: ['피해 100%', '피해 170% (관통)', '2연타 150%+화상4'], s: ['영구 공격 +3', '영구 공격 +8', '영구 공격 +18'], sh: ['공격+3', '공격+8', '공격+18'], lad: '★+3 · ★★+8 · ★★★+18' },

      gale: { name: '질풍', d: ['피해 80%', '피해 115% · 기+1', '2연타 110% · 기+2'], s: ['영구 속도 +28%', '영구 속도 +39%', '영구 속도 +76%'], sh: ['속도+28%', '속도+39%', '속도+76%'], lad: '★+28% · ★★+39% · ★★★+76%' },

      iron: { name: '철갑', d: ['보호막 +8', '보호막 +18', '보호막+40 · 반사12'], s: ['영구 방어 +2', '영구 방어 +5', '영구 방어 +12'], sh: ['방어+2', '방어+5', '방어+12'], lad: '★+2 · ★★+5 · ★★★+12' },

      vital: { name: '생명력', d: ['회복 +14', '회복 +32', '회복+65 · 보호막20'], s: ['영구 최대체력 +10', '영구 최대체력 +24', '영구 최대체력 +55'], sh: ['체력+10', '체력+24', '체력+55'], lad: '★+10 · ★★+24 · ★★★+55' },

      keen: { name: '예리함', d: ['피해 85%', '확정 치명 140%', '확정 치명 210%'], s: ['영구 공격 +4', '영구 공격 +9', '영구 공격 +14'], sh: ['공격+4', '공격+9', '공격+14'], lad: '★+4 · ★★+9 · ★★★+14' },

      drain: { name: '흡혼', d: ['흡혈 타격 110%', '흡혈180% · 회복10', '강흡혈260% · 회복25'], s: ['영구 최대체력 +10', '영구 최대체력 +24', '영구 최대체력 +50'], sh: ['체력+10', '체력+24', '체력+50'], lad: '★+10 · ★★+24 · ★★★+50' },

      flame: { name: '화염', d: ['전체 80%+화상4', '전체145%+화상10', '전체220%+화상22'], s: ['영구 공격 +2', '영구 공격 +5', '영구 공격 +12'], sh: ['공격+2', '공격+5', '공격+12'], lad: '★+2 · ★★+5 · ★★★+12' },

      aegis: { name: '수호', d: ['보호막 +16', '보호막 +36', '보호막+75 · 충격30'], s: ['방어+2 · 체력+6', '방어+5 · 체력+15', '방어+12 · 체력+40'], sh: ['방2/체6', '방5/체15', '방12/체40'], lad: '★방2/체6 · ★★방5/체15 · ★★★방12/체40' }

    },

    relics: {

      lantern:   { name: '옥빛 등불', desc: '전투 중 기(Ki) 회복 속도 +28%' },

      heartwood: { name: '고목의 심장', desc: '전투 시작 시 보호막 +28 획득' },

      feather:   { name: '붉은 깃털', desc: '즉시 공격 +6 영구 증가' },

      souljar:   { name: '혼불 항아리', desc: '3장 합성 시 공격 +3, 체력 +10 추가 증가' },

      windbell:  { name: '바람의 방울', desc: '즉시 속도 +25% 영구 증가' },

      dagger:    { name: '피의 비수', desc: '즉시 체력 +20, 치명타 시 체력 +3 회복' },

      ember:     { name: '불씨의 부적', desc: '화상 피해 +50%, 전투 시작 시 화상 4 부여' },

      moss:      { name: '수호수의 이끼', desc: '전투 승리 시 최대 체력 25% 추가 회복' }

    },

    story: {

      2: {

        title: '📜 깨진 석등의 잔향',

        vignette: '이끼 낀 석등 아래에서 미약한 푸른 불꽃이 흔들린다. 과거의 수호자가 남긴 흔적인 듯하다.',

        choices: [

          { l: '불씨를 거둔다', e: '영혼석 +35 획득', r: () => '석등 속에서 맑은 영혼석 35개를 건져 올렸다.' },

          { l: '등불에 손을 얹는다', e: '합성 짝이 맞는 1성 카드 1장 획득', r: n => `푸른 잔향이 「${n} ★」 카드로 응결되었다.` },

          { l: '조용히 기를 가다듬는다', e: '최대 체력 +12 · 체력 30% 회복', r: () => '숨결이 맑아지며 최대 체력이 +12 늘고 상처가 아물었다.' }

        ]

      },

      5: {

        title: '📜 붉은 수액의 샘',

        vignette: '갈라진 뿌리 틈에서 붉게 빛나는 수액이 솟아난다. 달콤하지만 섬뜩한 기운이 감돈다.',

        choices: [

          { l: '수액을 마신다', e: '체력 -18 · 영구 공격 +10', r: () => '타오르는 기운이 혈맥을 관통한다. (공격 +10)' },

          { l: '병에 담아 정화한다', e: '영구 방어 +3 · 최대 체력 +20', r: () => '맑은 이슬로 변한 수액이 몸을 감싼다. (방어 +3, 체력 +20)' },

          { l: '샘가에 영혼석을 바친다', e: '영혼석 -20 · 무작위 유물 1개 획득', r: n => `샘물이 갈라지며 유물 「${n}」이(가) 떠올랐다!` }

        ]

      },

      8: {

        title: '📜 고목의 마지막 기억',

        vignette: '타락한 심장의 문턱에서 맑은 바람이 스친다. 고목이 어둠에 잠기기 전 남긴 마지막 조각이다.',

        choices: [

          { l: '검붉은 가시를 베어낸다', e: '영구 공격 +10 · 공속 +0.16', r: () => '칼끝에 벼린 의지가 날카롭게 선다. (공격 +10, 공속 +0.16)' },

          { l: '뿌리의 온기를 품는다', e: '체력 완전 회복 · 방어 +6, 체력 +30', r: () => '오래된 숲의 온기가 온몸을 가득 채웠다.' },

          { l: '기억의 불씨를 해방한다', e: '공격 +12 · 합성 지원 카드 1장', r: (n, st) => `기억이 「${n} ${st}」 카드로 피어났다. (공격 +12)` }

        ]

      }

    }

  },

  en: {

    docTitle: 'Rootwood Guardian — Spirit Deckbuilding Auto-Battler',


    subtitle: 'SPIRIT DECKBUILDING AUTO-BATTLER',

    title: 'Rootwood Guardian',

    rules: 'Pick <strong>1 of 3 deck types</strong> and start with <strong>6 cards</strong>, drawing <strong>3</strong> each battle. Grow the deck one reward at a time.<br>Played cards go to discard; when the deck empties, shuffle discard back in. Spend <strong>Ki</strong> for strikes and <strong>permanent stat boosts</strong>.',

    startBtn: 'Start Run',

    prologueLbl: 'PROLOGUE · NIGHT OF THE ROOTWOOD',

    prologueLines: 'On the night dark fissures crept through the forest veins,<br>the guardian spirits lost their calm and faded into shadow.<br>The last lantern-bearer marches deep to purify the <strong>Corrupted Root Sovereign</strong>.',

    prologueGo: 'Enter the Forest',

    prologueSkip: 'Skip',

    ki: 'Ki',

    deck: 'Deck',

    drawPile: 'Draw pile',

    hand: 'Hand',

    discard: 'Discard',

    deckFlow: (total, draw, hand, discard) => `Deck ${total} = draw ${draw} + hand ${hand} + discard ${discard}`,

    starterDeck: (name, total, list) => `Chosen starter deck '${name}' (${total}): ${list}`,

    deckSetupKicker: 'Before battle · Starter deck',

    deckSetupTitle: 'Choose your starter deck type',

    deckSetupSub: 'Pick one of three 6-card decks. Your choice starts the first battle; rewards add one card at a time.',

    deckSetupTotal: () => '6 cards each · hand of 3 · grows by rewards',

    deckSetupCount: n => `×${n}`,

    deckSetupConfirm: 'Start battle with chosen deck →',

    deckSetupPickFirst: 'Pick a deck first',

    deckTypes: {
      balanced: { name: 'Balanced Guardian', tag: 'Even attack and defense', pros: 'Pros: steady against anything; merge fodder comes evenly.', cons: 'Cons: no explosive burst.' },
      offense: { name: 'Gale Swordsman', tag: 'Cut them down fast', pros: 'Pros: fastest early fights with speed and crit.', cons: 'Cons: no defense cards, hits hurt.' },
      guardian: { name: 'Ironwall Warden', tag: 'Endure and stack HP', pros: 'Pros: shields and healing; very sturdy late.', cons: 'Cons: slow attacks, longer fights.' }
    },
    deckRule: (total, handSize) => `Shuffle all ${total} cards, then draw ${handSize}. Playing a card sends it to discard and draws 1. When the draw pile empties, shuffle discard back into the deck.`,

    rewardBasisEarly: 'Reward pool: early on, one card you already own twice is guaranteed as a merge candidate; the rest use rarity weights. Only the chosen card joins your deck.',

    rewardBasis: 'Reward pool: four distinct cards are rolled by rarity weight. Only the chosen card joins your deck.',

    stats: { hp: 'HP', def: 'DEF', atk: 'ATK', aspd: 'Speed', shd: 'SHD' },

    tags: { elite: 'Elite', boss: 'Boss', battle: 'Battle', event: 'Event', current: 'Current' },

    prepPrefix: 'Prep',

    nextBtn: 'Next Battle →',

    autoMerge: n => `✨ Auto Merge (${n})`,

    relicHead: '🏺 Choose 1 Elite Relic',

    rewardHead: '🎁 Battle Reward (Pick 1 Free)',

    rewardPickPrompt: 'Compare ownership and merge growth before picking',

    rewardTaken: 'Reward Claimed',

    rewardDoneMsg: 'Card added! Check your Deck Status panel to merge 3 matching copies.',

    shopHead: '🏮 Forest Shrine Shop',

    rerollBtn: '🔄 Reroll (💎15)',

    healBtn: '💚 Heal +35% (💎20)',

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

    synLabels: { atk: 'ATK 30: Pierce + crit Ki', maxHp: 'HP 220: Overheal→Shield', def: 'DEF 10: 50% Reflect', aspd: 'Speed +100%: Dodge Counter' },

    routeTitle: { std: '⚔ Standard Path', elite: '★ Elite Trial', shrine: '🏮 Shrine Rest' },

    routeDesc: { std: 'Balanced fight · Base Stones', elite: 'Tougher foe · +20 Stones & Relic', shrine: 'Heal 30% HP + 12 Stones' },

    tactics: { swarm: 'Fast Swarm Wave', tank: 'High Armor Foe', heavy: 'Heavy Hits Ahead', elite: 'Elite · Relic Drop', boss: 'Boss: High HP · Combo' },

    counterWord: 'COUNTER!',

    rarity: { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' },

    tabDeck: '✦ Merge · Deck', tabShop: '🏮 Shop', tabRoute: '◈ Next Path',

    skipReward: 'Skip', mergeReadyCount: (n) => `${n} merge(s) ready!`, continueToHub: 'Open Camp →',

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

    endTopCards: 'Highest-Tier Cards Forged',

    endMeta: (m, d, r) => `Merges: ${m} · Deck: ${d} · Relics: ${r}`,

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

    cards: {

      blade: { name: 'Blade Qi', d: ['DMG 100%', 'DMG 170% (Pierce)', '2x 150% + Burn 4'], s: ['Perm ATK +3', 'Perm ATK +8', 'Perm ATK +18'], sh: ['ATK+3', 'ATK+8', 'ATK+18'], lad: '★+3 · ★★+8 · ★★★+18' },

      gale: { name: 'Gale Step', d: ['DMG 80%', 'DMG 115% · Ki +1', '2x 110% · Ki +2'], s: ['Perm Speed +28%', 'Perm Speed +39%', 'Perm Speed +76%'], sh: ['SPD+28%', 'SPD+39%', 'SPD+76%'], lad: '★+28% · ★★+39% · ★★★+76%' },

      iron: { name: 'Ironbark', d: ['Shield +8', 'Shield +18', 'Shield +40 · Thorn 12'], s: ['Perm DEF +2', 'Perm DEF +5', 'Perm DEF +12'], sh: ['DEF+2', 'DEF+5', 'DEF+12'], lad: '★+2 · ★★+5 · ★★★+12' },

      vital: { name: 'Vitality', d: ['Heal +14', 'Heal +32', 'Heal +65 · Shd 20'], s: ['Perm Max HP +10', 'Perm Max HP +24', 'Perm Max HP +55'], sh: ['HP+10', 'HP+24', 'HP+55'], lad: '★+10 · ★★+24 · ★★★+55' },

      keen: { name: 'Keen Eye', d: ['DMG 85%', 'Guar. Crit 140%', 'Guar. Crit 210%'], s: ['Perm ATK +4', 'Perm ATK +9', 'Perm ATK +14'], sh: ['ATK+4', 'ATK+9', 'ATK+14'], lad: '★+4 · ★★+9 · ★★★+14' },

      drain: { name: 'Soul Sip', d: ['Drain 110%', 'Drain 180% · +10HP', 'Drain 260% · +25HP'], s: ['Perm Max HP +10', 'Perm Max HP +24', 'Perm Max HP +50'], sh: ['HP+10', 'HP+24', 'HP+50'], lad: '★+10 · ★★+24 · ★★★+50' },

      flame: { name: 'Lantern Fire', d: ['AoE 80% + Burn 4', 'AoE 145% + Burn 10', 'AoE 220% + Burn 22'], s: ['Perm ATK +2', 'Perm ATK +5', 'Perm ATK +12'], sh: ['ATK+2', 'ATK+5', 'ATK+12'], lad: '★+2 · ★★+5 · ★★★+12' },

      aegis: { name: 'Root Aegis', d: ['Shield +16', 'Shield +36', 'Shd +75 · Pulse 30'], s: ['DEF+2 · HP+6', 'DEF+5 · HP+15', 'DEF+12 · HP+40'], sh: ['D2/H6', 'D5/H15', 'D12/H40'], lad: '★D2/H6 · ★★D5/H15 · ★★★D12/H40' }

    },

    relics: {

      lantern:   { name: 'Jade Lantern', desc: 'Ki regeneration speed +22% in battle' },

      heartwood: { name: 'Heartwood Core', desc: 'Start each battle with Shield +28' },

      feather:   { name: 'Crimson Plume', desc: 'Instant ATK +6' },

      souljar:   { name: 'Spirit Jar', desc: 'Each merge grants ATK +3 & Max HP +10' },

      windbell:  { name: 'Wind Chime', desc: 'Instant Speed +25%' },

      dagger:    { name: 'Night Fang', desc: 'Instant Max HP +20; crits heal 3 HP' },

      ember:     { name: 'Ember Charm', desc: 'Burn DMG +50%; apply 4 Burn at start' },

      moss:      { name: 'Sanctuary Moss', desc: 'Extra 25% Max HP heal after victory' }

    },

    story: {

      2: {

        title: '📜 Echo of the Cracked Lantern',

        vignette: 'A faint blue flame flickers beneath a mossy lantern, left behind by an earlier guardian.',

        choices: [

          { l: 'Gather the embers', e: 'Gain 35 Soul Stones', r: () => 'You gathered 35 luminous Soul Stones.' },

          { l: 'Touch the lantern', e: 'Gain 1 merge-helper ★ card', r: n => `The blue echo formed into ${n} ★.` },

          { l: 'Calm your breath', e: 'Max HP +12 · Heal 30%', r: () => 'Your spirit steadied: Max HP +12 and wounds mended.' }

        ]

      },

      5: {

        title: '📜 Spring of Crimson Sap',

        vignette: 'Glowing red sap wells from a split root. Its scent is sweet, yet strangely fierce.',

        choices: [

          { l: 'Drink the sap', e: 'HP -18 · Perm ATK +10', r: () => 'Fierce warmth surges through you (ATK +10).' },

          { l: 'Purify in a vial', e: 'Perm DEF +3 · Max HP +20', r: () => 'Clear dew shields your body (DEF +3, Max HP +20).' },

          { l: 'Offer Soul Stones', e: 'Stones -20 · Random Relic', r: n => `The spring bestowed the relic ${n}!` }

        ]

      },

      8: {

        title: '📜 Last Memory of the Ancient Tree',

        vignette: 'At the threshold of the Corrupted Heart, a gentle breeze reveals a memory before the darkness.',

        choices: [

          { l: 'Cut the dark thorns', e: 'Perm ATK +10 · ASPD +0.16', r: () => 'Your resolve sharpens (ATK +10, ASPD +0.16).' },

          { l: 'Embrace the root warmth', e: 'Full Heal · DEF +6, HP +30', r: () => 'Ancient warmth restores you completely.' },

          { l: 'Release the ember memory', e: 'ATK +12 · 1 merge-helper card', r: (n, st) => `Memory forged ${n} ${st} (ATK +12).` }

        ]

      }

    }

  },

  zh: {

    docTitle: '根林守护者 — 灵韵卡组自动战斗',


    subtitle: '灵韵卡组自动战斗',

    title: '根林守护者',

    rules: '从<strong>3种卡组类型中选1种</strong>，以<strong>6张</strong>开始，每场战斗抽<strong>3张</strong>。通过奖励一张张扩充卡组。<br>打出的牌进入弃牌堆；牌库抽空后将弃牌洗回。消耗<strong>气(Ki)</strong>攻击并<strong>永久叠加属性</strong>。',

    startBtn: '开始游戏',

    prologueLbl: '序章 · 根林之夜',

    prologueLines: '黑色裂隙侵蚀根林水脉的那一夜，<br>守护灵们接连失控，光芒黯淡。<br>最后的灯火守护者踏入深林，誓要净化<strong>堕落古木之主</strong>。',

    prologueGo: '踏入森林',

    prologueSkip: '跳过',

    ki: '气',

    deck: '牌库',

    drawPile: '剩余牌库',

    hand: '手牌',

    discard: '弃牌',

    deckFlow: (total, draw, hand, discard) => `卡组共${total}张 = 剩余${draw} + 手牌${hand} + 弃牌${discard}`,

    starterDeck: (name, total, list) => `已选初始卡组「${name}」${total}张：${list}`,

    deckSetupKicker: '战斗开始前 · 初始卡组',

    deckSetupTitle: '选择初始卡组类型',

    deckSetupSub: '从三种6张卡组中选一种。所选卡组开启首战，奖励每次增加1张。',

    deckSetupTotal: () => '每组6张 · 手牌3张 · 靠奖励成长',

    deckSetupCount: n => `×${n}张`,

    deckSetupConfirm: '用所选卡组开始战斗 →',

    deckSetupPickFirst: '请先选择卡组',

    deckTypes: {
      balanced: { name: '均衡守护者', tag: '攻防均衡', pros: '优点：应对任何敌人都不差，合成材料均匀。', cons: '缺点：爆发不足。' },
      offense: { name: '疾风剑客', tag: '快速斩杀', pros: '优点：攻速与暴击让前期战斗最快。', cons: '缺点：没有防御牌，挨打很疼。' },
      guardian: { name: '铁壁守望者', tag: '坚守叠生命', pros: '优点：护盾与回复，后期非常坚固。', cons: '缺点：攻击缓慢，战斗拖长。' }
    },
    deckRule: (total, handSize) => `将当前${total}张卡全部洗牌后抽${handSize}张。打出一张进入弃牌堆并补抽1张；剩余牌库抽空后将弃牌洗回。`,

    rewardBasisEarly: '奖励候选规则：前期保证出现一种已持有2张的合成候选，其余按稀有度权重抽取。只有选中的1张加入卡组。',

    rewardBasis: '奖励候选规则：按稀有度权重抽取4种不同卡牌。只有选中的1张加入卡组。',

    stats: { hp: '生命', def: '防御', atk: '攻击', aspd: '速度', shd: '护盾' },

    tags: { elite: '精英', boss: '首领', battle: '战斗', event: '事件', current: '当前位置' },

    prepPrefix: '整备',

    nextBtn: '下一场战斗 →',

    autoMerge: n => `✨ 一键合成 (${n}项)`,

    relicHead: '🏺 精英胜利遗物选择 (1个)',

    rewardHead: '🎁 战斗奖励卡牌 (免费选1张)',

    rewardPickPrompt: '对比持有情况与合成提升后选择',

    rewardTaken: '奖励已领取',

    rewardDoneMsg: '卡牌已加入卡组！可在右侧查看3张合成。',

    shopHead: '🏮 林间神龛商店',

    rerollBtn: '🔄 刷新 (💎15)',

    healBtn: '💚 回复 +35% (💎20)',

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

    synLabels: { atk: '攻击 30: 穿甲·暴击回气', maxHp: '生命 220: 溢出转护盾', def: '防御 10: 反弹50%', aspd: '速度 +100%: 闪避反击' },

    routeTitle: { std: '⚔ 标准路线', elite: '★ 精英挑战', shrine: '🏮 神龛休整' },

    routeDesc: { std: '均衡战斗 · 基础灵石', elite: '强敌 · +20灵石与遗物', shrine: '回复30%生命 + 12灵石' },

    tactics: { swarm: '多敌突袭波次', tank: '高护甲 · 持久战', heavy: '重击预警', elite: '精英 · 遗物奖励', boss: '首领：高血量·连击' },

    counterWord: '反击!',

    rarity: { common: '普通', rare: '稀有', epic: '史诗', legendary: '传说' },

    tabDeck: '✦ 合成 · 卡组', tabShop: '🏮 商店', tabRoute: '◈ 下一路线',

    skipReward: '跳过', mergeReadyCount: (n) => `有 ${n} 组卡牌可合成！`, continueToHub: '进入整备 →',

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

    endTopCards: '最高星级卡牌',

    endMeta: (m, d, r) => `合成次数：${m} · 最终卡组：${d}张 · 遗物：${r}个`,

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

    cards: {

      blade: { name: '剑气', d: ['伤害 100%', '伤害 170%(穿透)', '2连击150%+灼烧4'], s: ['永久攻击 +3', '永久攻击 +8', '永久攻击 +18'], sh: ['攻击+3', '攻击+8', '攻击+18'], lad: '★+3 · ★★+8 · ★★★+18' },

      gale: { name: '疾风', d: ['伤害 80%', '伤害115% · 气+1', '2连击110% · 气+2'], s: ['永久速度 +28%', '永久速度 +39%', '永久速度 +76%'], sh: ['速度+28%', '速度+39%', '速度+76%'], lad: '★+28% · ★★+39% · ★★★+76%' },

      iron: { name: '铁甲', d: ['护盾 +8', '护盾 +18', '护盾+40 · 反伤12'], s: ['永久防御 +2', '永久防御 +5', '永久防御 +12'], sh: ['防御+2', '防御+5', '防御+12'], lad: '★+2 · ★★+5 · ★★★+12' },

      vital: { name: '生机', d: ['回复 +14', '回复 +32', '回复+65 · 护盾20'], s: ['永久生命 +10', '永久生命 +24', '永久生命 +55'], sh: ['生命+10', '生命+24', '生命+55'], lad: '★+10 · ★★+24 · ★★★+55' },

      keen: { name: '锐意', d: ['伤害 85%', '必暴 140%', '必暴 210%'], s: ['永久攻击 +4', '永久攻击 +9', '永久攻击 +14'], sh: ['攻击+4', '攻击+9', '攻击+14'], lad: '★+4 · ★★+9 · ★★★+14' },

      drain: { name: '噬魂', d: ['吸血击 110%', '吸血180%·回10', '强吸血260%·回25'], s: ['永久生命 +10', '永久生命 +24', '永久生命 +50'], sh: ['生命+10', '生命+24', '生命+50'], lad: '★+10 · ★★+24 · ★★★+50' },

      flame: { name: '灯焰', d: ['全体80%+灼烧4', '全体145%+灼烧10', '全体220%+灼烧22'], s: ['永久攻击 +2', '永久攻击 +5', '永久攻击 +12'], sh: ['攻击+2', '攻击+5', '攻击+12'], lad: '★+2 · ★★+5 · ★★★+12' },

      aegis: { name: '根护', d: ['护盾 +16', '护盾 +36', '护盾+75 · 震波30'], s: ['防御+2 · 生命+6', '防御+5 · 生命+15', '防御+12 · 生命+40'], sh: ['防2/生6', '防5/生15', '防12/生40'], lad: '★防2/生6 · ★★防5/生15 · ★★★防12/生40' }

    },

    relics: {

      lantern:   { name: '玉光灯笼', desc: '战斗中气(Ki)回复速度 +28%' },

      heartwood: { name: '古木之心', desc: '每场战斗开始获得护盾 +28' },

      feather:   { name: '赤羽', desc: '立即攻击+6' },

      souljar:   { name: '魂火瓮', desc: '每次3卡合成额外攻击+3、生命+10' },

      windbell:  { name: '风铃', desc: '立即速度+25%' },

      dagger:    { name: '夜刃', desc: '立即生命+20，暴击回复3生命' },

      ember:     { name: '余烬符', desc: '灼烧伤害+50%，开局赋予灼烧4' },

      moss:      { name: '护树青苔', desc: '战斗胜利额外回复25%生命' }

    },

    story: {

      2: {

        title: '📜 碎灯的余响',

        vignette: '长满青苔的石灯下摇曳着微弱蓝焰，似乎是前任守护者留下的印记。',

        choices: [

          { l: '收集余烬', e: '获得 35 魂石', r: () => '从石灯中拾获了35枚清澈魂石。' },

          { l: '轻触灯笼', e: '获得1张可凑对的1星卡', r: n => `蓝色余响凝结为「${n} ★」。` },

          { l: '静心调息', e: '最大生命+12 · 回复30%', r: () => '气息清朗，最大生命+12并回复了伤势。' }

        ]

      },

      5: {

        title: '📜 赤色树液之泉',

        vignette: '裂开的树根缝隙涌出泛红树液，甘甜中带着一丝凌厉气息。',

        choices: [

          { l: '饮下树液', e: '生命-18 · 永久攻击+10', r: () => '炽热灵力贯通经脉。（攻击+10）' },

          { l: '装瓶净化', e: '永久防御+3 · 最大生命+20', r: () => '树液化作清露护体。（防御+3，生命+20）' },

          { l: '献上魂石', e: '魂石-20 · 随机遗物1个', r: n => `泉水涌现出遗物「${n}」！` }

        ]

      },

      8: {

        title: '📜 古木最后的记忆',

        vignette: '在堕落之心门前，清风吹散阴霾，露出古木沉沦前的最后碎片。',

        choices: [

          { l: '斩断黑棘', e: '永久攻击+10 · 攻速+0.16', r: () => '意志如刃般锐利。（攻击+10，攻速+0.16）' },

          { l: '拥抱根脉余温', e: '回满生命 · 防御+6、生命+30', r: () => '古老的温暖填满了全身。' },

          { l: '释放记忆火种', e: '攻击+12 · 合成辅助卡1张', r: (n, st) => `记忆化为「${n} ${st}」。（攻击+12）` }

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

