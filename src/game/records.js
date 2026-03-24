/**
 * localStorage 기록 저장/불러오기
 * 키: 'maze-records', 값: { [level]: { timeMs, moves } }
 */
const STORAGE_KEY = 'maze-records'

export function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function saveRecord(level, timeMs, moves) {
  try {
    const records = loadRecords()
    const existing = records[level]
    if (!existing || timeMs < existing.timeMs) {
      records[level] = { timeMs, moves }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
    }
  } catch {
    // localStorage unavailable (private mode 등)
  }
}
