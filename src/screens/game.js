/**
 * 게임 플레이 화면 — Canvas 전용 렌더링 루프
 */
import { generateMaze } from '../maze/generator.js'
import { solveMaze } from '../maze/solver.js'
import { renderMaze } from '../render/maze-renderer.js'
import { calcCellSize } from '../render/canvas.js'
import { createPlayer, tryMove, tryMoveDir } from '../game/player.js'
import { createGameState, startTimer, pauseTimer, getElapsedMs, formatTime } from '../game/state.js'
import { getLevelConfig, calcStars } from '../game/levels.js'
import { saveRecord } from '../game/records.js'
import { createKeyboardInput } from '../input/keyboard.js'
import { createTouchInput } from '../input/touch.js'

export function createGameScreen(ctx, canvasEl, hudEl, onClear) {
  let cells = null
  let rows = 0, cols = 0
  let cellSize = 0
  let player = null
  let state = null
  let solution = null
  let hintPath = null
  let keyboard = null
  let touch = null
  let rafId = null
  let lastTime = 0
  let levelCfg = null

  const timerEl = hudEl.querySelector('#hud-timer')
  const movesEl = hudEl.querySelector('#hud-moves')
  const levelEl = hudEl.querySelector('#hud-level')
  const hintBtn = hudEl.querySelector('#hud-hint')

  function initLevel(cfg) {
    levelCfg = cfg
    rows = cfg.rows
    cols = cfg.cols
    cells = generateMaze(rows, cols)
    solution = solveMaze(cells, rows, cols)
    cellSize = calcCellSize(rows, cols)
    player = createPlayer(0, 0)
    state = createGameState()
    state.level = cfg.level
    state.timeLimitMs = cfg.timeLimitMs
    hintPath = null

    // DFS는 완전 연결 미로를 보장하므로 null은 이론상 불가능 — 방어적 재시도 루프
    let attempts = 0
    while (!solution && attempts < 5) {
      console.warn(`[Maze] No solution found - regenerating (attempt ${++attempts})`)
      cells = generateMaze(rows, cols)
      solution = solveMaze(cells, rows, cols)
    }
    if (solution) {
      console.log(`[Maze] Level ${cfg.level} (${rows}x${cols}) - optimal path: ${solution.length} steps`)
    }

    levelEl.textContent = `레벨 ${cfg.level}`
    movesEl.textContent = '이동: 0'
    timerEl.textContent = '00:00'
  }

  function handleMove(key) {
    if (!cells || !player) return
    const moved = tryMove(player, key, cells, rows, cols)
    if (moved) {
      state.moves++
      // 상태 변경 시에만 DOM 업데이트
      movesEl.textContent = `이동: ${state.moves}`
      hintPath = null // 이동하면 힌트 숨김

      // 클리어 판정
      if (player.r === rows - 1 && player.c === cols - 1) {
        handleClear()
      }
    }
  }

  function handleSwipe(dir) {
    if (!cells || !player) return
    const moved = tryMoveDir(player, dir, cells, rows, cols)
    if (moved) {
      state.moves++
      movesEl.textContent = `이동: ${state.moves}`
      hintPath = null

      if (player.r === rows - 1 && player.c === cols - 1) {
        handleClear()
      }
    }
  }

  function handleClear() {
    pauseTimer(state)
    const elapsedMs = getElapsedMs(state)
    saveRecord(state.level, elapsedMs, state.moves)
    const stars = solution ? calcStars(state.moves, solution.length) : 1
    // 리소스 정리는 manager.go('clear') → exit()에 위임
    onClear({ level: state.level, timeMs: elapsedMs, moves: state.moves, stars, optimalMoves: solution ? solution.length : 0 })
  }

  function loop(ts) {
    if (!state) return
    rafId = requestAnimationFrame(loop)

    const dt = ts - lastTime
    lastTime = ts

    // 타이머 업데이트 — 상태 변경 시에만 DOM 업데이트 (초 단위)
    if (state.timerActive) {
      const elapsed = getElapsedMs(state)
      const newSec = Math.floor(elapsed / 1000)
      const prevSec = Math.floor((elapsed - dt) / 1000)
      if (newSec !== prevSec) {
        timerEl.textContent = formatTime(elapsed)
      }

      // 시간제한 체크
      if (state.timeLimitMs && elapsed >= state.timeLimitMs) {
        pauseTimer(state)
        // 시간 초과 — 재시작 처리
        handleTimeOut()
        return
      }
    }

    renderMaze(ctx, cells, rows, cols, cellSize, player, hintPath)
  }

  function handleTimeOut() {
    // 리소스 정리는 manager.go('clear') → exit()에 위임
    onClear({ level: state.level, timeMs: state.timeLimitMs, moves: state.moves, stars: 0, timeout: true, optimalMoves: solution ? solution.length : 0 })
  }

  function enter() {
    const cfg = getLevelConfig(state?.level ?? 1)
    initLevel(cfg)
    startTimer(state)

    keyboard = createKeyboardInput(handleMove)
    keyboard.attach()

    touch = createTouchInput(handleSwipe)
    touch.attach(canvasEl)

    hintBtn.onclick = () => {
      hintPath = hintPath ? null : solution
    }

    hudEl.classList.remove('hidden')
    lastTime = performance.now()
    rafId = requestAnimationFrame(loop)
  }

  function enterLevel(cfg) {
    initLevel(cfg)
    startTimer(state)

    if (!keyboard) {
      keyboard = createKeyboardInput(handleMove)
      keyboard.attach()
      touch = createTouchInput(handleSwipe)
      touch.attach(canvasEl)
    }

    hintBtn.onclick = () => {
      hintPath = hintPath ? null : solution
    }

    hudEl.classList.remove('hidden')
    lastTime = performance.now()
    if (rafId) cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(loop)
  }

  function exit() {
    if (rafId) cancelAnimationFrame(rafId)
    rafId = null
    if (keyboard) { keyboard.detach(); keyboard = null }
    if (touch) { touch.detach(canvasEl); touch = null }
    hudEl.classList.add('hidden')
    hintBtn.onclick = null
  }

  function update() {}
  function render() {}

  return { enter, exit, update, render, enterLevel }
}
