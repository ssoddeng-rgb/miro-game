/**
 * 터치 스와이프 입력 처리
 * Safari iOS 딜레이 방지: { passive: false }
 */
const MIN_SWIPE_PX = 30

export function createTouchInput(onSwipe) {
  let startX = 0
  let startY = 0

  function handleTouchStart(e) {
    e.preventDefault()
    const t = e.changedTouches[0]
    startX = t.clientX
    startY = t.clientY
  }

  function handleTouchEnd(e) {
    e.preventDefault()
    const t = e.changedTouches[0]
    const dx = t.clientX - startX
    const dy = t.clientY - startY
    const absDx = Math.abs(dx)
    const absDy = Math.abs(dy)

    if (Math.max(absDx, absDy) < MIN_SWIPE_PX) return

    if (absDx > absDy) {
      onSwipe(dx > 0 ? 'right' : 'left')
    } else {
      onSwipe(dy > 0 ? 'down' : 'up')
    }
  }

  function attach(el) {
    el.addEventListener('touchstart', handleTouchStart, { passive: false })
    el.addEventListener('touchend', handleTouchEnd, { passive: false })
  }

  function detach(el) {
    el.removeEventListener('touchstart', handleTouchStart)
    el.removeEventListener('touchend', handleTouchEnd)
  }

  return { attach, detach }
}
