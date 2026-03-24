/**
 * 키보드 입력 처리 (WASD + 방향키)
 */
export function createKeyboardInput(onMove) {
  const KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'])

  function handleKeyDown(e) {
    if (KEYS.has(e.key)) {
      e.preventDefault()
      onMove(e.key)
    }
  }

  function attach() {
    window.addEventListener('keydown', handleKeyDown)
  }

  function detach() {
    window.removeEventListener('keydown', handleKeyDown)
  }

  return { attach, detach }
}
