/**
 * 화면 전환 상태 머신 (title → game → clear → title)
 * 각 screen: { enter(), exit(), update(dt), render(ctx) }
 */
export function createScreenManager(screens) {
  let current = null
  let transitioning = false

  function go(name) {
    if (transitioning) return
    transitioning = true
    if (current) screens[current].exit?.()
    current = name
    screens[current].enter?.()
    transitioning = false
  }

  return { go, getCurrent: () => current }
}
