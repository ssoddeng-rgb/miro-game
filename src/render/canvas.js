/**
 * Canvas 초기화 및 반응형 크기 조정
 * devicePixelRatio 처리 포함
 */
export function initCanvas(canvasEl) {
  const ctx = canvasEl.getContext('2d')

  function resize() {
    const dpr = window.devicePixelRatio || 1
    const w = window.innerWidth
    const h = window.innerHeight

    canvasEl.width = w * dpr
    canvasEl.height = h * dpr
    canvasEl.style.width = w + 'px'
    canvasEl.style.height = h + 'px'

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.scale(dpr, dpr)
  }

  resize()
  window.addEventListener('resize', resize)

  return { ctx, getSize: () => ({ w: window.innerWidth, h: window.innerHeight }) }
}

/**
 * 현재 캔버스 크기 기준으로 미로 셀 크기 계산
 * 최소 셀 크기: 20px
 */
export function calcCellSize(rows, cols) {
  const padding = 48 // HUD 높이 등 여백
  const availW = window.innerWidth - padding
  const availH = window.innerHeight - padding * 2
  const cellSize = Math.floor(Math.min(availW / cols, availH / rows))
  return Math.max(cellSize, 20)
}
