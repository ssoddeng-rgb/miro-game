/**
 * 플레이어 위치 및 이동 로직
 */
export function createPlayer(r = 0, c = 0) {
  return { r, c }
}

const WALL_MAP = {
  ArrowUp:    { dr: -1, dc:  0, wall: 'top' },
  ArrowDown:  { dr:  1, dc:  0, wall: 'bottom' },
  ArrowLeft:  { dr:  0, dc: -1, wall: 'left' },
  ArrowRight: { dr:  0, dc:  1, wall: 'right' },
  w: { dr: -1, dc:  0, wall: 'top' },
  s: { dr:  1, dc:  0, wall: 'bottom' },
  a: { dr:  0, dc: -1, wall: 'left' },
  d: { dr:  0, dc:  1, wall: 'right' },
  W: { dr: -1, dc:  0, wall: 'top' },
  S: { dr:  1, dc:  0, wall: 'bottom' },
  A: { dr:  0, dc: -1, wall: 'left' },
  D: { dr:  0, dc:  1, wall: 'right' },
}

/**
 * 플레이어 이동 시도
 * @returns {boolean} 이동 성공 여부
 */
export function tryMove(player, key, cells, rows, cols) {
  const move = WALL_MAP[key]
  if (!move) return false

  const cell = cells[player.r][player.c]
  if (cell[move.wall]) return false // 벽에 막힘

  const nr = player.r + move.dr
  const nc = player.c + move.dc
  if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return false

  player.r = nr
  player.c = nc
  return true
}

/**
 * 방향에서 이동 정보 반환 (터치 스와이프용)
 */
export function tryMoveDir(player, dir, cells, rows, cols) {
  const dirMap = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }
  return tryMove(player, dirMap[dir], cells, rows, cols)
}
