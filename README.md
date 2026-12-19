# 뿌리숲의 수호자 — Rootwood Guardian

동양 판타지 정령 덱빌딩 오토배틀러 웹 게임 프로젝트입니다. 외부 CDN·네트워크 호출이 전혀 없는 순수 정적 구조로 **GitHub Pages** 및 **YouTube Playables** 배포에 바로 사용할 수 있습니다.

## 폴더 구조

```text
rootwood-guardian/
├── index.html          # 시맨틱 진입 HTML (CSS/JS 상대 경로 참조)
├── css/
│   └── style.css       # 가로 모드 전용 레이아웃, 카드 등급 프레임, 3탭 정비소 UI
├── js/
│   ├── i18n.js         # 한국어 / English / 简体中文 다국어 사전 및 언어 헬퍼
│   ├── data.js         # 카드·등급·유물·몬스터·스테이지 데이터 및 에셋 경로 매니페스트
│   ├── audio.js        # Web Audio API 기반 절차적 효과음 엔진 (음소거 지원)
│   └── game.js         # 게임 루프, 캔버스 렌더러, 스쿼시&스트레치 모션, 느와르 VFX, UI 로직
├── assets/
│   ├── bg_mint.webp    # 1~3단계 바이옴 배경 (안개 민트 숲)
│   ├── bg_sunset.webp  # 4~6단계 바이옴 배경 (노을 유적)
│   ├── bg_dusk.webp    # 7~9단계 바이옴 배경 (황혼 고목림)
│   ├── hero.webp       # 주인공 스프라이트 (투명 WebP)
│   ├── boss_stag.webp  # 최종 보스 '타락한 고목의 주인' (투명 WebP)
│   ├── enemy_moth.webp # 부적 나방 (투명 WebP)
│   ├── enemy_imp.webp  # 이끼 가면 도깨비 (투명 WebP)
│   └── enemy_bell.webp # 깨진 범종령 (투명 WebP)
└── README.md
```

## 로컬에서 미리보기

외부 에셋 경로(`./assets/*.webp`)를 안정적으로 로드하려면 간단한 로컬 HTTP 서버로 실행하세요.

```bash
cd rootwood-guardian
python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000`으로 접속하면 즉시 플레이할 수 있습니다.

## GitHub Pages 배포 방법

1. 새 GitHub 저장소(Repository)를 만들고 이 폴더 안의 모든 파일(`index.html`, `css/`, `js/`, `assets/`)을 루트에 업로드(push)합니다.
2. 저장소의 **Settings → Pages**에서 Source를 `Deploy from a branch`, Branch를 `main` / `/ (root)`로 선택합니다.
3. 몇 분 후 발급되는 `https://<사용자명>.github.io/<저장소명>/` 주소로 바로 실행됩니다.

## 새 몬스터 이미지 추가 방법

1. 배경이 제거된 투명 `.webp` 파일을 `assets/` 폴더에 저장합니다. (예: `assets/enemy_fox.webp`)
2. `js/data.js`의 `ART_PATHS`에 새 키와 경로를 등록합니다.
   ```js
   fox: './assets/enemy_fox.webp'
   ```
3. `js/game.js`의 `drawEnemy` 내 `spriteKey` 매핑 및 `SIL` 실루엣 생성 분기에 키를 연결하면 피격 흰색 플래시와 키프레임 모션이 자동으로 적용됩니다.

## YouTube Playables 배포 체크리스트

- **초기 번들 용량**: 30 MiB 이하 권장 (현재 전체 프로젝트 약 **420 KB** 수준)
- **전체 번들 용량**: 250 MiB 이하 제한 충족
- **개별 파일 크기**: 모든 이미지·JS·CSS 파일이 512 KiB 미만으로 매우 가볍습니다.
- **외부 네트워크 호출**: 0건 (Google Fonts, CDN, 외부 이미지/오디오 없음)
- **자동 일시정지**: `document.visibilitychange` 이벤트로 백그라운드 전환 시 타이머 및 Web Audio 자동 일시정지/재개

## 몬스터 로스터 (50종)

- 총 50종: 일반 30, 탱커 6, 엘리트 13, 보스 1
- 각 몬스터는 체력·공격·공격속도·방어·크기·처치 보상(영석)·등장 스테이지 범위·가중치·행동 패턴을 가집니다.
- 행동 패턴: 기본, 신속, 독, 격노, 저주, 보호막, 중갑, 회피, 재생, 폭발(3타 강화), 기 흡수, 흡혈, 가시 반사
- 스폰은 스테이지별 가중 랜덤 풀에서 뽑으며, 엘리트 스테이지는 엘리트 1종을 선봉으로, 보스 스테이지는 보스를 선봉으로 고정합니다.
- 스프라이트는 기존 4종을 재사용하되 몬스터별 색조(tint)와 이름표로 구분합니다.

## 50종 전용 스프라이트와 모션 (v2)
- 몹 50종 전부 `assets/mobs/<kind>.png` 전용 일러스트 스프라이트를 사용합니다. 원본 시트는 `assets/sheets/sheet1~4.webp`, 분리 스크립트는 `tools/slice_mobs.py`입니다.
- 모션 계열: hover(부유·날갯짓), float(둥실), slither(꿈틀), hop(점프), stomp(묵직한 보행), charge(돌진), stalk(잠행 보행).
- 이동 중/대기 중 사이클 속도가 다르고, 공격은 예비동작→타격→복귀, 피격은 플래시·스쿼시·넉백, 사망은 가라앉기·기울기·축소·페이드로 표현합니다.
- 한계: 프레임 단위 셀 애니메이션이 아니라 전용 일러스트 1장에 절차적 변형 모션을 적용한 방식입니다.
