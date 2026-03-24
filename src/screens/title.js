/**
 * 시작 화면 — HTML div 오버레이
 */
import { loadRecords } from '../game/records.js'

export function createTitleScreen(overlayEl, onStart) {
  let el = null
  let selectedDifficulty = 'normal'

  const DIFFICULTIES = {
    easy:   { label: '쉬움',  startLevel: 1 },
    normal: { label: '보통',  startLevel: 1 },
    hard:   { label: '어려움', startLevel: 3 },
  }

  function enter() {
    const records = loadRecords()

    el = document.createElement('div')
    el.className = 'screen-card'
    el.innerHTML = `
      <h1>🌀 미로</h1>
      <p>출구를 찾아라</p>
      <div class="difficulty-group">
        <button class="diff-btn${selectedDifficulty === 'easy' ? ' active' : ''}" data-diff="easy">쉬움</button>
        <button class="diff-btn${selectedDifficulty === 'normal' ? ' active' : ''}" data-diff="normal">보통</button>
        <button class="diff-btn${selectedDifficulty === 'hard' ? ' active' : ''}" data-diff="hard">어려움</button>
      </div>
      <button class="btn-primary" id="start-btn">게임 시작</button>
      <div class="best-records" id="best-records-section"></div>
    `

    el.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedDifficulty = btn.dataset.diff
        el.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'))
        btn.classList.add('active')
      })
    })

    el.querySelector('#start-btn').addEventListener('click', () => {
      const cfg = DIFFICULTIES[selectedDifficulty]
      onStart({ difficulty: selectedDifficulty, startLevel: cfg.startLevel })
    })

    // 최고 기록 표시
    const recSection = el.querySelector('#best-records-section')
    const recordEntries = Object.entries(records)
    if (recordEntries.length > 0) {
      recSection.innerHTML = '<h3>최고 기록</h3>' +
        recordEntries
          .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
          .slice(0, 5)
          .map(([lv, r]) => `<div class="stat"><span class="stat-label">레벨 ${lv}</span><span class="stat-value">${formatTime(r.timeMs)} / ${r.moves}이동</span></div>`)
          .join('')
    }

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

  return { enter, exit, update, render }
}

function formatTime(ms) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
