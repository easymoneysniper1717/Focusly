// Service orchestration layer: clock-in module three-level fallback chain
//   getList:  mock API -> direct LocalStorage read -> empty array
//   add:      mock API -> direct LocalStorage write
// Design rationale: three-level fallback ensures graceful degradation on any layer failure
//   - mock API failure -> direct LS read/write, keeps offline usable
//   - add fallback is special: duplicate check lives in Mock API layer,
//     direct LS write would bypass it, so only emergency-write when LS is empty,
//     otherwise throw to let user retry
//   - switch to real HTTP API: chain becomes HTTP -> LS cache, no changes here
import { clockApi } from '../api/clockApi.js'
import * as storage from '../utils/storage.js'
import { normalizeClockRecord, normalizeClockList } from '../utils/normalize.js'
import { STORAGE_KEYS } from '../utils/constants.js'

export async function getClockList() {
  try {
    const list = await clockApi.getList()
    return normalizeClockList(list)
  } catch {
    const raw = storage.getJson(STORAGE_KEYS.clock)
    return normalizeClockList(raw)
  }
}

export async function addClock(record) {
  const normalized = normalizeClockRecord(record)
  try {
    const result = await clockApi.add(normalized)
    return normalizeClockRecord(result)
  } catch {
    // When Mock API fails (including duplicate error), do not fallback to direct LS write
    // because duplicate check is done in Mock API layer, direct write would bypass it
    // Only fallback when Mock API itself is unavailable
    if (storage.getJson(STORAGE_KEYS.clock) === null) {
      // Emergency fallback when no data at all
      storage.setJson(STORAGE_KEYS.clock, [normalized])
    }
    throw new Error('\u6253\u5361\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5')
  }
}
