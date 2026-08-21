// Mock API implementation: statistics module
// - Simulate network latency (200-500ms)
// - Data source: sessions (completed focus sessions) from LocalStorage
// - Aggregate sessions by date into StatisticItem { date, studyTime }
// - Generate continuous date range, fill 0 for dates without records
import * as storage from '../utils/storage.js'
import { STORAGE_KEYS } from '../utils/constants.js'
import { getLocalDateStr, offsetDate } from '../utils/format.js'

// Simulate network latency
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Generate continuous date range (oldest to newest)
// e.g. generateDateRange(7) => [6 days ago, ..., today]
export function generateDateRange(days) {
  const range = []
  const today = getLocalDateStr()
  for (let i = days - 1; i >= 0; i--) {
    range.push(offsetDate(today, -i))
  }
  return range
}

// Aggregate sessions by date into StatisticItem list
// - sessions: [{ date, durationSec, completedAt }]
// - dateRange: ['2026-08-15', ..., '2026-08-21']
// - returns: [{ date, studyTime }] (studyTime in minutes, 0 if no records)
export function aggregateSessions(sessions, dateRange) {
  const list = Array.isArray(sessions) ? sessions : []
  return dateRange.map((date) => {
    const totalSec = list
      .filter((s) => s.date === date)
      .reduce((sum, s) => sum + (Number(s.durationSec) || 0), 0)
    return {
      date,
      studyTime: Math.floor(totalSec / 60),
    }
  })
}

export const statApi = {
  // Get weekly statistics (7 consecutive days, fill 0 for missing)
  async getWeekStat() {
    await delay(200 + Math.random() * 300)
    const sessions = storage.getJson(STORAGE_KEYS.sessions)
    const dateRange = generateDateRange(7)
    return aggregateSessions(sessions, dateRange)
  },

  // Get monthly statistics (30 consecutive days, fill 0 for missing)
  async getMonthStat() {
    await delay(200 + Math.random() * 300)
    const sessions = storage.getJson(STORAGE_KEYS.sessions)
    const dateRange = generateDateRange(30)
    return aggregateSessions(sessions, dateRange)
  },
}
