/**
 * 클리어 화면 — HTML div 오버레이
 */
import { starsToEmoji } from '../game/levels.js'

export function createClearScreen(overlayEl, onNext, onRestart) {
  let el = null

  function enter(result) {
    el = document.createElement('div')
    el.className = 'screen-card'

    const timeStr = formatTime(result.timeMs)
    const stars = starsToEmoji(result.stars)
    const isTimeout = result.timeout === true

    if (isTimeout) {
      el.innerHTML = `
        <h2>⏰ 시간 초과!</h2>
        <p>아쉽게도 시간이 부족했어요.</p>
        <div class="stat"><span class="stat-label">이동 횟수</span><span class="stat-value">${result.moves}회</span></div>
        <div class="stat"><span class="stat-label">최적 경로</span><span class="stat-value">${result.optimalMoves}칸</span></div>
        <div style="margin-top:24px">
          <button class="btn-primary" id="restart-btn">다시 도전</button>
        </div>
      `
    } else {
      el.innerHTML = `
        <h2>🎉 클리어!</h2>
        <div class="stars">${stars}</div>
        <div class="stat"><span class="stat-label">레벨</span><span class="stat-value">${result.level}</span></div>
        <div class="stat"><span class="stat-label">소요 시간</span><span class="stat-value">${timeStr}</span></div>
        <div class="stat"><span class="stat-label">이동 횟수</span><span class="stat-value">${result.moves}회</span></div>
        <div class="stat"><span class="stat-label">최적 경로</span><span class="stat-value">${result.optimalMoves}칸</span></div>
        <div style="margin-top:24px">
          <button class="btn-primary" id="next-btn">다음 레벨 →</button>
          <button class="btn-secondary" id="restart-btn">다시 하기</button>
        </div>
      `
    }

    const nextBtn = el.querySelector('#next-btn')
    if (nextBtn) nextBtn.addEventListener('click', () => onNext(result.level + 1))

    el.querySelector('#restart-btn').addEventListener('click', () => onRestart(result.level))

    overlayEl.appendChild(el)
    overlayEl.style.display = 'flex'
  }

  function exit() {
    if (el) {
      overlayEl.removeChild(el)
      el = null
    }
    overlayEl.style.display = 'none'
  }

  function update() {}
  function render() {}

  // enter는 result 파라미터를 받으므로 screen-manager와 살짝 다름
  // screen-manager에서 go('clear', result) 형태로 호출
  return { enter, exit, update, render }
}

function formatTime(ms) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
