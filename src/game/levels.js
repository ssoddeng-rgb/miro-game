/**
 * 레벨별 난이도 설정
 * 모든 플랫폼 공통 18x18 상한 (모바일 최소 셀 20px 기준)
 * 상한 이후 시간 제한으로 난이도 증가
 */
const GRID_PROGRESSION = [7, 11, 15, 18]
const MAX_GRID = 18
const BASE_TIME_LIMIT_MS = null // 초반 레벨은 시간제한 없음
const TIME_LIMIT_START_LEVEL = 5 // 이 레벨부터 시간제한 적용
const TIME_LIMIT_BASE_MS = 120_000 // 2분
const TIME_LIMIT_REDUCTION_MS = 10_000 // 레벨당 10초 감소
const TIME_LIMIT_MIN_MS = 30_000 // 최소 30초

export function getLevelConfig(level) {
  const gridIndex = Math.min(level - 1, GRID_PROGRESSION.length - 1)
  const gridSize = GRID_PROGRESSION[gridIndex]

  let timeLimitMs = null
  if (level >= TIME_LIMIT_START_LEVEL) {
    const reduction = (level - TIME_LIMIT_START_LEVEL) * TIME_LIMIT_REDUCTION_MS
    timeLimitMs = Math.max(TIME_LIMIT_BASE_MS - reduction, TIME_LIMIT_MIN_MS)
  }

  return {
    level,
    rows: gridSize,
    cols: gridSize,
    timeLimitMs,
  }
}

export function getMaxLevel() {
  return 99 // 시간제한이 최소에 도달한 후 유지
}

/**
 * 별점 평가: BFS 최적 경로 대비 이동 횟수
 * 3성: 최적의 1.5배 이하
 * 2성: 최적의 2.5배 이하
 * 1성: 그 외
 */
export function calcStars(moves, optimalLength) {
  if (optimalLength <= 0) return 1
  const ratio = moves / optimalLength
  if (ratio <= 1.5) return 3
  if (ratio <= 2.5) return 2
  return 1
}

export function starsToEmoji(stars) {
  return '★'.repeat(stars) + '☆'.repeat(3 - stars)
}
