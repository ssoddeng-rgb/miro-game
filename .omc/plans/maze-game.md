# 미로찾기 웹게임 구현 계획

**생성일:** 2026-03-22
**수정일:** 2026-03-22 (Critic ITERATE 판정 반영)
**상태:** 확인 대기

---

## RALPLAN-DR 요약

### Principles (설계 원칙)

1. **제로 서버 의존성**: index.html을 브라우저에서 열기만 하면 즉시 플레이 가능. 외부 API, CDN, 서버 호출 없음.
2. **최소 의존성**: 런타임 라이브러리 없이 Vanilla JS + Canvas API로 구현. 번들 크기 최소화.
3. **점진적 복잡도**: 핵심 루프(미로 생성 -> 이동 -> 클리어)를 먼저 완성하고, 레벨/UI를 후속 추가.
4. **모바일 우선 반응형**: 터치 입력과 작은 화면을 1순위로 지원. 키보드는 부가 입력.
5. **단일 책임 모듈화**: 미로 생성, 렌더링, 입력 처리, 게임 상태를 독립 모듈로 분리.

### Decision Drivers (주요 결정 요인)

1. **정적 배포 제약**: 빌드 결과물이 `dist/` 폴더 하나로 완결되어야 함 (GitHub Pages, Netlify 등 즉시 배포)
2. **개발 속도**: 1인 개발 기준 빠른 프로토타이핑과 즉각적 피드백 루프
3. **번들 크기 / 성능**: 게임 특성상 초기 로딩이 빨라야 하며 60fps 렌더링 유지

### Viable Options

#### 기술 스택

| 옵션 | Pros | Cons |
|------|------|------|
| **A. Vanilla JS + Canvas (권장)** | 의존성 0, 번들 최소, Canvas가 미로 렌더링에 최적, 학습 곡선 없음 | UI 컴포넌트 직접 구현 필요 |
| **B. React + Canvas** | 컴포넌트 재사용, 상태 관리 편리 | 게임 규모 대비 과도한 오버헤드, 번들 크기 증가 (~140KB+), 정적 번들 복잡도 상승 |
| **C. Phaser.js (게임 엔진)** | 물리엔진/애니메이션 내장, 게임 개발 특화 | 미로찾기에는 과도한 기능, 번들 크기 ~1MB+, 학습 곡선 |

**결정: Option A (Vanilla JS + Canvas)**
- 미로찾기는 2D 그리드 기반으로 Canvas API만으로 충분
- React의 가상 DOM은 게임 루프와 충돌하며, 이 규모에서 이점 없음
- Phaser.js는 물리엔진이 필요 없는 퍼즐 게임에 과잉

#### 빌드 도구

| 옵션 | Pros | Cons |
|------|------|------|
| **A. Vite (권장)** | HMR 즉시 반영, ESM 네이티브, 설정 최소, 빌드 속도 최상 | Node.js 필요 (개발 시에만) |
| **B. 빌드 도구 없음 (순수 HTML)** | 설정 0, 즉시 시작 | 모듈 분리 어려움, 코드 관리 한계 |
| **C. Webpack** | 생태계 성숙, 플러그인 풍부 | 설정 복잡, Vite 대비 느림 |

**결정: Option A (Vite)**
- ES 모듈 기반으로 코드 분리하면서도 단일 번들 출력
- 개발 중 HMR로 즉각 피드백, 빌드 시 정적 파일 생성

#### 미로 생성 알고리즘

| 옵션 | Pros | Cons |
|------|------|------|
| **A. Recursive Backtracking / DFS (권장)** | 구현 간단, 긴 통로 생성으로 탐색 재미 극대화, 모든 셀 방문 보장 | 재귀 깊이 주의 (반복문 변환으로 해결) |
| **B. Prim's Algorithm** | 짧은 분기가 많아 다양한 경로, 구현 단순 | 미로가 너무 열려있어 난이도 낮음 |
| **C. Wilson's Algorithm** | 균일 분포 (수학적으로 아름다운 미로) | 구현 복잡, 생성 시간 불예측 |

**결정: Option A (DFS Recursive Backtracking)**
- 긴 복도와 막다른 길이 자연스러운 미로찾기 경험 제공
- 스택 기반 반복문으로 변환하면 큰 미로도 안전

---

## 프로젝트 구조

```
miro_game/
├── index.html              # 진입점 (개발용)
├── package.json
├── vite.config.js
├── public/
│   └── favicon.ico
├── src/
│   ├── main.js             # 앱 진입점, 게임 초기화
│   ├── maze/
│   │   ├── generator.js    # DFS 미로 생성 알고리즘
│   │   └── solver.js       # 풀이 경로 계산 (힌트 기능용)
│   ├── game/
│   │   ├── state.js        # 게임 플레이 상태만 (레벨, 타이머, 이동 횟수)
│   │   ├── player.js       # 플레이어 위치/이동 로직
│   │   └── levels.js       # 레벨별 난이도 설정 (그리드 크기, 시간제한, 상한)
│   ├── render/
│   │   ├── canvas.js       # Canvas 초기화, 크기 조정
│   │   ├── maze-renderer.js # 미로 벽/경로 렌더링
│   │   └── ui-renderer.js  # HUD (타이머, 이동횟수, 레벨)
│   ├── input/
│   │   ├── keyboard.js     # 키보드 입력 (WASD, 방향키)
│   │   └── touch.js        # 터치/스와이프 입력
│   └── screens/
│       ├── screen-manager.js # 화면 전환 상태 머신 (title -> game -> clear -> title)
│       ├── title.js        # 시작 화면 (HTML div 오버레이 조작)
│       ├── game.js         # 게임 플레이 화면 (Canvas 렌더링 루프)
│       └── clear.js        # 클리어 화면 (HTML div 오버레이 조작)
├── styles/
│   └── main.css            # 전역 스타일, 반응형
└── dist/                   # 빌드 출력 (정적 배포용)
```

---

## UI 렌더링 전략 (하이브리드)

게임 성능과 메뉴 접근성을 동시에 확보하기 위해 하이브리드 렌더링 전략을 채택한다.

| 화면 영역 | 렌더링 방식 | 이유 |
|-----------|-------------|------|
| 게임 플레이 화면 (game screen) | **Canvas 전용** | 60fps 게임 루프 성능 유지 |
| 시작 화면 + 클리어 화면 | **HTML div 오버레이** (`position: absolute`) | 버튼 접근성 확보, 폼 요소 네이티브 지원 |
| HUD (타이머, 이동횟수) | **Canvas 위 fixed-position HTML 요소** | 게임 루프와 독립적으로 DOM 업데이트 |

### 모듈별 역할 분리

- `screens/screen-manager.js`: 화면 전환 상태 머신 (title -> game -> clear -> title). 각 screen 모듈의 `enter()`/`exit()` 호출 관리.
- `screens/title.js`, `screens/clear.js`: HTML div 오버레이를 생성/제거. DOM 요소 직접 조작.
- `screens/game.js`: Canvas 렌더링 루프 담당. `update(dt)`, `render(ctx)` 인터페이스.
- `game/state.js`: 게임 플레이 상태만 관리 (현재 레벨, 타이머, 이동 횟수). 화면 전환 상태는 포함하지 않음.

### Screen 모듈 인터페이스

각 screen 모듈은 다음 인터페이스를 구현한다:
```
{ enter(), exit(), update(dt), render(ctx) }
```
- `enter()`: 화면 진입 시 초기화 (DOM 요소 생성, 이벤트 바인딩)
- `exit()`: 화면 이탈 시 정리 (DOM 요소 제거, 이벤트 해제)
- `update(dt)`: 매 프레임 상태 업데이트 (game screen만 실질적 구현)
- `render(ctx)`: 매 프레임 Canvas 렌더링 (game screen만 실질적 구현)

---

## 핵심 기능 목록

### 미로 생성
- DFS Recursive Backtracking (스택 기반 반복문)
- 입력: 그리드 크기 (rows x cols)
- 출력: 2D 배열 (벽/통로 정보), 시작점, 종료점
- 시작점은 좌상단, 종료점은 우하단 (대각선 최대 거리)

### 플레이어 컨트롤
- 키보드: WASD + 방향키
- 터치: 스와이프 방향 감지 (최소 거리 임계값)
- 벽 충돌 판정: 이동 전 목표 셀의 벽 상태 확인

### 게임 상태 관리
- 레벨 시스템: 레벨 증가 시 그리드 크기 확대, 상한 도달 후 시간 제한으로 난이도 증가
  - 레벨 진행: 7x7 -> 11x11 -> 15x15 -> 18x18 (상한)
  - 최소 셀 크기: 20px (모바일 360px 기준, 최대 18x18)
  - 데스크톱도 동일 18x18 상한 적용 (일관된 경험, 추후 확장 가능)
  - 18x18 상한 도달 이후: 그리드 크기 유지, 시간 제한 추가/단축으로 난이도 증가
- 타이머: 경과 시간 실시간 표시
- 이동 횟수 카운터
- 최고 기록 localStorage 저장

### 화면 전환
- 시작 화면: 타이틀, "게임 시작" 버튼, 난이도 선택
- 게임 화면: 미로 + HUD (타이머, 이동횟수, 현재 레벨)
- 클리어 화면: 완료 시간, 이동 횟수, 별점 평가, "다음 레벨" / "다시 하기"

---

## 빌드 파이프라인

```
개발: vite dev (HMR, ES 모듈)
빌드: vite build -> dist/ (단일 index.html, JS/CSS 인라인)
배포: dist/ 폴더를 정적 호스팅에 업로드, 또는 file://로 직접 열기
```

- `vite-plugin-singlefile` (dev dependency)을 사용하여 빌드 시 모든 JS/CSS를 index.html에 인라인
- 빌드 결과물: **단일 index.html 파일** (외부 리소스 참조 없음, `file://` 프로토콜 완전 호환)

### vite.config.js 설정

```js
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  plugins: [viteSingleFile()],
  base: './',
  build: {
    target: 'esnext',
    assetsInlineLimit: 100000000,
    cssCodeSplit: false
  }
})
```

---

## 단계별 구현 순서

### Phase 1: 핵심 게임 루프 (MVP)

**Step 1: 프로젝트 초기화 및 기반 구축**
- Vite 프로젝트 생성 (vanilla 템플릿)
- `vite-plugin-singlefile` dev dependency 설치
- `vite.config.js` 설정 (빌드 파이프라인 섹션 참조)
- 프로젝트 구조 디렉토리 생성
- Canvas 초기화 및 반응형 크기 조정 구현
- 기본 게임 루프 (requestAnimationFrame) 설정

수용 기준:
- [ ] `npm run dev`로 로컬 서버 실행, 빈 Canvas가 브라우저 전체 영역에 표시됨
- [ ] 브라우저 크기 변경 시 Canvas가 자동 조정됨
- [ ] `npm run build` 후 `dist/index.html`을 `file://` 프로토콜로 열어서 빈 Canvas가 정상 표시됨 (PoC)

**Step 2: 미로 생성 + 풀이 검증 + 렌더링**
- DFS 기반 미로 생성 알고리즘 구현 (스택 기반 반복문)
- 미로 데이터 구조 정의 (Cell 객체: 상/하/좌/우 벽 boolean)
- `maze/solver.js`: BFS 기반 풀이 알고리즘 구현 (최단 경로 반환)
- 미로 생성 직후 BFS로 풀이 가능성 검증 (풀이 불가 시 재생성)
- Canvas에 미로 렌더링 (벽 = 선, 통로 = 빈 공간)
- 시작점(녹색)/종료점(빨간색) 표시

수용 기준:
- [ ] 페이지 로드 시 랜덤 미로가 생성되어 Canvas에 표시됨
- [ ] 새로고침 시 매번 다른 미로가 생성됨
- [ ] 시작점과 종료점이 시각적으로 구분됨
- [ ] 생성된 미로가 항상 풀이 가능함을 BFS로 검증 (콘솔에서 최단 경로 길이 확인 가능)

**Step 3: 플레이어 이동 + 클리어 판정**
- 플레이어 위치 상태 관리 및 렌더링
- 키보드 입력 처리 (WASD, 방향키)
- 벽 충돌 판정 로직
- 종료점 도달 시 클리어 판정

수용 기준:
- [ ] 방향키/WASD로 플레이어가 한 칸씩 이동
- [ ] 벽을 통과할 수 없음
- [ ] 종료점 도달 시 alert 또는 콘솔에 클리어 메시지 출력

### Phase 2: 게임성 강화

**Step 4: 화면 전환 시스템 + UI/UX (하이브리드 렌더링)**
- `screens/screen-manager.js`: 화면 상태 머신 구현 (title -> game -> clear -> title)
- 각 screen 모듈에 `{ enter(), exit(), update(dt), render(ctx) }` 인터페이스 적용
- 시작 화면 (`title.js`): HTML div 오버레이로 타이틀 로고, 시작 버튼, 난이도 선택
- 클리어 화면 (`clear.js`): HTML div 오버레이로 경과 시간, 이동 횟수, 다음 레벨 / 재시작 버튼
- 게임 화면 (`game.js`): Canvas 전용 렌더링 루프
- HUD: Canvas 위 fixed-position HTML 요소로 타이머, 이동 횟수, 현재 레벨 실시간 표시
- CSS 기본 스타일링 (다크 테마, 중앙 정렬, 오버레이 레이아웃)

수용 기준:
- [ ] 시작 화면에서 난이도 선택 후 게임 시작 가능
- [ ] 게임 중 타이머와 이동 횟수가 실시간 업데이트됨
- [ ] 클리어 시 결과 화면으로 전환, "다음 레벨" 클릭으로 진행
- [ ] 시작/클리어 화면의 버튼이 HTML 네이티브 요소로 접근성 확보 (키보드 탭 이동 가능)

**Step 5: 터치 입력 + 모바일 대응**
- 터치 스와이프 감지 (touchstart/touchend 좌표 차이 계산)
- 모바일 뷰포트 메타 태그, 확대/축소 방지
- Canvas 크기를 디바이스 픽셀 비율에 맞게 조정
- 모바일 세로 모드 최적 레이아웃

수용 기준:
- [ ] 모바일 브라우저에서 스와이프로 플레이어 이동 가능
- [ ] 핀치 줌 비활성화, 전체 화면 활용
- [ ] 300ms 터치 딜레이 없음

### Phase 3: 완성도

**Step 6: 레벨 시스템 + 기록 저장 + 빌드 최종화**
- 레벨별 그리드 크기 설정: 7x7 -> 11x11 -> 15x15 -> 18x18 (상한)
- 18x18 상한 이후: 시간 제한 추가/단축으로 난이도 증가
- localStorage에 레벨별 최고 기록 저장/불러오기
- 별점 평가 (이동 횟수 기준: Step 2에서 구현한 BFS solver의 최적 경로 대비)
- 힌트 버튼: BFS solver 경로를 Canvas에 표시
- `vite build` 최종 확인, `file://` 프로토콜 배포 테스트

수용 기준:
- [ ] 레벨 클리어 시 다음 레벨로 자동 진행, 미로 크기 증가 (최대 18x18)
- [ ] 최대 레벨(18x18)에서 모바일 셀 크기 20px 이상 확인 (360px 화면 기준)
- [ ] 18x18 도달 이후 시간 제한이 적용되어 난이도가 계속 상승
- [ ] 최고 기록이 localStorage에 저장되고 시작 화면에 표시됨
- [ ] `npm run build` 실행 후 `dist/index.html`을 `file://`로 열어 게임이 정상 동작
- [ ] dist/ 폴더만으로 외부 의존성 없이 플레이 가능

---

## 전체 수용 기준 (최종 완료 조건)

1. `dist/index.html`을 파일 프로토콜(`file://`)로 열어도 게임 플레이 가능
2. 데스크톱 키보드 + 모바일 터치 양쪽 모두 동작
3. 미로가 매 게임마다 랜덤 생성되며, 항상 풀이 가능한 미로임
4. 레벨 진행 시 난이도(미로 크기)가 점진적으로 증가
5. 타이머, 이동 횟수, 최고 기록이 정상 표시 및 저장
6. 번들 크기 100KB 미만 (gzip 전)
7. 60fps 렌더링 유지 (18x18 그리드 기준)

---

## ADR (Architecture Decision Record)

**Decision:** Vanilla JS + Canvas API + Vite 빌드

**Drivers:**
1. 정적 번들 배포 제약 (서버 불필요)
2. 최소 번들 크기와 빠른 초기 로딩
3. 1인 개발 속도 최적화

**Alternatives Considered:**
- React + Canvas: UI 상태 관리 편리하나 게임 규모 대비 오버헤드 과다
- Phaser.js: 게임 엔진 기능 풍부하나 미로찾기에 불필요한 복잡성
- 빌드 도구 없음: 즉시 시작 가능하나 모듈 분리 및 코드 관리 한계

**Why Chosen:**
Canvas API는 2D 그리드 렌더링에 최적이며, Vanilla JS는 런타임 의존성이 0으로 번들 크기를 최소화. Vite는 개발 중 HMR을 제공하면서 빌드 시 단일 정적 파일 출력.

**Consequences:**
- UI 컴포넌트(버튼, 모달)는 하이브리드 렌더링으로 해결: 메뉴는 HTML 오버레이, 게임은 Canvas 전용
- 상태 관리를 직접 설계해야 함 -> `game/state.js` (게임 플레이 상태) + `screens/screen-manager.js` (화면 전환 상태 머신)로 역할 분리
- `vite-plugin-singlefile` 의존으로 빌드 시 단일 HTML 출력, `file://` 프로토콜 완전 호환

**Follow-ups:**
- 추후 사운드 효과 추가 시 Web Audio API 활용 검토
- 멀티플레이어 확장 시 WebSocket 서버 필요 (현재 범위 밖)
