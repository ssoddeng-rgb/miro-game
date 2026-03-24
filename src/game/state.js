/**
 * 게임 플레이 상태 관리 (화면 전환 상태는 screen-manager.js)
 */
export function createGameState() {
  return {
    level: 1,
    moves: 0,
    startTime: null,
    elapsedMs: 0,
    timerActive: false,
    timeLimitMs: null, // null = 시간제한 없음
    hintActive: false,
  }
}

export function startTimer(state) {
  state.startTime = Date.now() - state.elapsedMs
  state.timerActive = true
}

export function pauseTimer(state) {
  if (state.timerActive) {
    state.elapsedMs = Date.now() - state.startTime
    state.timerActive = false
  }
}

export function getElapsedMs(state) {
  if (state.timerActive) {
    return Date.now() - state.startTime
  }
  return state.elapsedMs
}

export function formatTime(ms) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const ss = String(s % 60).padStart(2, '0')
  const mm = String(m).padStart(2, '0')
  return `${mm}:${ss}`
}
