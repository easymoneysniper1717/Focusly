// Service orchestration layer: statistics module three-level fallback chain
//   getWeekStat:  mock API -> direct LocalStorage read + aggregate -> 7-day empty data
//   getMonthStat: mock API -> direct LocalStorage read + aggregate -> 30-day empty data
// When switching to real HTTP API, fallback chain becomes HTTP -> LS cache, no changes needed here
import { statApi } from '../api/statApi.js'
import { generateDateRange, aggregateSessions } from '../api/mockStatApi.js'
import * as storage from '../utils/storage.js'
import { normalizeStatList } from '../utils/normalize.js'
import { STORAGE_KEYS } from '../utils/constants.js'

export async function getWeekStat() {
  try {
    const list = await statApi.getWeekStat()
    return normalizeStatList(list)
  } catch {
    // Fallback: read sessions directly and aggregate into 7-day range
    const sessions = storage.getJson(STORAGE_KEYS.sessions)
    const dateRange = generateDateRange(7)
    return normalizeStatList(aggregateSessions(sessions, dateRange))
  }
}

export async function getMonthStat() {
  try {
    const list = await statApi.getMonthStat()
    return normalizeStatList(list)
  } catch {
    // Fallback: read sessions directly and aggregate into 30-day range
    const sessions = storage.getJson(STORAGE_KEYS.sessions)
    const dateRange = generateDateRange(30)
    return normalizeStatList(aggregateSessions(sessions, dateRange))
  }
}
