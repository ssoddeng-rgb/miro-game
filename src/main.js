/**
 * 앱 진입점 — 게임 초기화 및 화면 전환 오케스트레이션
 */
import { initCanvas } from './render/canvas.js'
import { createScreenManager } from './screens/screen-manager.js'
import { createTitleScreen } from './screens/title.js'
import { createGameScreen } from './screens/game.js'
import { createClearScreen } from './screens/clear.js'
import { getLevelConfig } from './game/levels.js'

const canvasEl = document.getElementById('game-canvas')
const overlayEl = document.getElementById('overlay')
const hudEl = document.getElementById('hud')

const { ctx } = initCanvas(canvasEl)

// 화면 참조 (forward reference용)
let manager = null
let gameScreen = null
let clearScreen = null

// 게임 시작
function onStart({ difficulty, startLevel }) {
  const cfg = getLevelConfig(startLevel)
  gameScreen.enterLevel(cfg)
  manager.go('game')
}

// 클리어 처리
function onClear(result) {
  manager.go('clear')
  clearScreen.enter(result)
}

// 다음 레벨
function onNext(nextLevel) {
  clearScreen.exit()
  const cfg = getLevelConfig(nextLevel)
  gameScreen.enterLevel(cfg)
  manager.go('game')
}

// 다시 하기 (같은 레벨)
function onRestart(level) {
  clearScreen.exit()
  const cfg = getLevelConfig(level)
  gameScreen.enterLevel(cfg)
  manager.go('game')
}

// 화면 생성
const titleScreen = createTitleScreen(overlayEl, onStart)
gameScreen = createGameScreen(ctx, canvasEl, hudEl, onClear)
clearScreen = createClearScreen(overlayEl, onNext, onRestart)

// 화면 관리자 초기화
// clear screen은 enter(result)를 직접 호출하므로 screen-manager의 enter()는 no-op
manager = createScreenManager({
  title: titleScreen,
  game: {
    enter: () => {},  // enterLevel()로 직접 호출
    exit: () => gameScreen.exit(),
  },
  clear: {
    enter: () => {},  // enter(result)로 직접 호출
    exit: () => clearScreen.exit(),
  },
})

// 앱 시작 — 타이틀 화면
manager.go('title')
