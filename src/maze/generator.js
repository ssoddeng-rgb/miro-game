/**
 * DFS Recursive Backtracking 미로 생성 (스택 기반 반복문)
 * Cell: { top, right, bottom, left } — true = 벽 있음
 */
export function generateMaze(rows, cols) {
  // 모든 셀을 벽으로 초기화
  const cells = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ top: true, right: true, bottom: true, left: true }))
  )

  const visited = Array.from({ length: rows }, () => Array(cols).fill(false))

  const DIRS = [
    { dr: -1, dc: 0, wall: 'top',    opposite: 'bottom' },
    { dr:  0, dc: 1, wall: 'right',  opposite: 'left'   },
    { dr:  1, dc: 0, wall: 'bottom', opposite: 'top'    },
    { dr:  0, dc: -1, wall: 'left',  opposite: 'right'  },
  ]

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }

  // 스택 기반 DFS
  const stack = [{ r: 0, c: 0 }]
  visited[0][0] = true

  while (stack.length > 0) {
    const { r, c } = stack[stack.length - 1]

    const neighbors = shuffle(
      DIRS
        .map(d => ({ r: r + d.dr, c: c + d.dc, wall: d.wall, opposite: d.opposite }))
        .filter(n => n.r >= 0 && n.r < rows && n.c >= 0 && n.c < cols && !visited[n.r][n.c])
    )

    if (neighbors.length === 0) {
      stack.pop()
    } else {
      const next = neighbors[0]
      // 벽 제거
      cells[r][c][next.wall] = false
      cells[next.r][next.c][next.opposite] = false
      visited[next.r][next.c] = true
      stack.push({ r: next.r, c: next.c })
    }
  }

  return cells
}
