/**
 * 미로 + 플레이어 + 힌트 경로 Canvas 렌더링
 */
export function renderMaze(ctx, cells, rows, cols, cellSize, player, hintPath) {
  const offsetX = Math.floor((window.innerWidth - cols * cellSize) / 2)
  const offsetY = Math.floor((window.innerHeight - rows * cellSize) / 2) + 20

  // 배경 초기화
  ctx.fillStyle = '#0a0a0f'
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight)

  // 힌트 경로
  if (hintPath && hintPath.length > 0) {
    ctx.fillStyle = 'rgba(255, 200, 0, 0.18)'
    for (const { r, c } of hintPath) {
      ctx.fillRect(
        offsetX + c * cellSize + 2,
        offsetY + r * cellSize + 2,
        cellSize - 4,
        cellSize - 4
      )
    }
  }

  // 시작점 (녹색)
  ctx.fillStyle = 'rgba(50, 220, 100, 0.3)'
  ctx.fillRect(offsetX, offsetY, cellSize, cellSize)

  // 종료점 (빨간색)
  ctx.fillStyle = 'rgba(220, 60, 60, 0.4)'
  ctx.fillRect(
    offsetX + (cols - 1) * cellSize,
    offsetY + (rows - 1) * cellSize,
    cellSize,
    cellSize
  )

  // 종료점 아이콘
  ctx.fillStyle = '#ff6060'
  ctx.font = `${Math.floor(cellSize * 0.6)}px serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('★', offsetX + (cols - 1) * cellSize + cellSize / 2, offsetY + (rows - 1) * cellSize + cellSize / 2)

  // 벽 그리기
  ctx.strokeStyle = '#4a4a7a'
  ctx.lineWidth = 2
  ctx.lineCap = 'square'

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = offsetX + c * cellSize
      const y = offsetY + r * cellSize
      const cell = cells[r][c]

      ctx.beginPath()
      if (cell.top)    { ctx.moveTo(x, y);              ctx.lineTo(x + cellSize, y) }
      if (cell.right)  { ctx.moveTo(x + cellSize, y);   ctx.lineTo(x + cellSize, y + cellSize) }
      if (cell.bottom) { ctx.moveTo(x, y + cellSize);   ctx.lineTo(x + cellSize, y + cellSize) }
      if (cell.left)   { ctx.moveTo(x, y);              ctx.lineTo(x, y + cellSize) }
      ctx.stroke()
    }
  }

  // 플레이어
  if (player) {
    const px = offsetX + player.c * cellSize + cellSize / 2
    const py = offsetY + player.r * cellSize + cellSize / 2
    const radius = Math.floor(cellSize * 0.32)

    ctx.beginPath()
    ctx.arc(px, py, radius, 0, Math.PI * 2)
    ctx.fillStyle = '#7090ff'
    ctx.fill()
    ctx.strokeStyle = '#a0b8ff'
    ctx.lineWidth = 2
    ctx.stroke()
  }
}

export function getMazeOffset(rows, cols, cellSize) {
  return {
    offsetX: Math.floor((window.innerWidth - cols * cellSize) / 2),
    offsetY: Math.floor((window.innerHeight - rows * cellSize) / 2) + 20,
  }
}
