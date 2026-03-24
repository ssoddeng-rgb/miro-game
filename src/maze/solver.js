/**
 * BFS 기반 미로 풀이 (시작: [0,0] → 종료: [rows-1, cols-1])
 * Returns: 경로 배열 [{r, c}, ...] 또는 null (풀이 불가)
 */
export function solveMaze(cells, rows, cols) {
  const start = { r: 0, c: 0 }
  const end = { r: rows - 1, c: cols - 1 }

  const queue = [start]
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false))
  const parent = Array.from({ length: rows }, () => Array(cols).fill(null))
  visited[0][0] = true

  const MOVES = [
    { dr: -1, dc: 0, wall: 'top' },
    { dr:  0, dc: 1, wall: 'right' },
    { dr:  1, dc: 0, wall: 'bottom' },
    { dr:  0, dc: -1, wall: 'left' },
  ]

  while (queue.length > 0) {
    const cur = queue.shift()

    if (cur.r === end.r && cur.c === end.c) {
      // 경로 역추적
      const path = []
      let node = end
      while (node) {
        path.unshift(node)
        node = parent[node.r][node.c]
      }
      return path
    }

    for (const move of MOVES) {
      const nr = cur.r + move.dr
      const nc = cur.c + move.dc
      if (
        nr >= 0 && nr < rows &&
        nc >= 0 && nc < cols &&
        !visited[nr][nc] &&
        !cells[cur.r][cur.c][move.wall]
      ) {
        visited[nr][nc] = true
        parent[nr][nc] = cur
        queue.push({ r: nr, c: nc })
      }
    }
  }

  return null
}
