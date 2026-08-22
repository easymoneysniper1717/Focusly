// Clock-in management composable
// - sessions: completed focus sessions ({ date, durationSec }), persisted to LocalStorage
// - records: clock-in record list, operated via API layer
// - todayStudyTime: today's total focus time (minutes), calculated from sessions
// - hasCheckedToday: whether checked in today
// - streakDays: consecutive check-in days
// - addSession: record a completed focus session
// - checkIn: check in (with duplicate prevention)

import { ref, computed } from 'vue'
import * as clockService from '../services/clockService.js'
import * as storage from '../utils/storage.js'
import { STORAGE_KEYS } from '../utils/constants.js'
import {
  getLocalDateStr,
  getLocalDateTimeStr,
  calcContinuousDays,
} from '../utils/format.js'

export function useClock() {
  // Completed focus sessions
  const sessions = ref([])
  // Clock-in records
  const records = ref([])
  const loaded = ref(false)
  const loading = ref(false)

  const today = computed(() => getLocalDateStr())

  // Today's total focus time (minutes), sum from sessions filtered by today
  const todayStudyTime = computed(() => {
    const todayStr = today.value
    const totalSec = sessions.value
      .filter((s) => s.date === todayStr)
      .reduce((sum, s) => sum + (Number(s.durationSec) || 0), 0)
    return Math.floor(totalSec / 60)
  })

  // Whether checked in today
  const hasCheckedToday = computed(() =>
    records.value.some((r) => r.date === today.value),
  )

  // Clock-in date set (for calculating consecutive days)
  const recordDateSet = computed(() =>
    records.value.map((r) => r.date),
  )

  // Consecutive check-in days algorithm:
  // - Today already checked in: count backwards from today
  // - Today NOT checked in: count backwards from yesterday (preserves accumulated streak)
  // Why not return 0 when today isn't checked in?
  //   User may check in later today; returning 0 would wipe out
  //   the streak built up before yesterday - bad UX.
  const streakDays = computed(() =>
    calcContinuousDays(recordDateSet.value),
  )

  // Load clock-in records + sessions
  async function load() {
    loading.value = true
    try {
      // Load clock-in records
      const list = await clockService.getClockList()
      records.value = list
      // Load sessions
      const rawSessions = storage.getJson(STORAGE_KEYS.sessions)
      sessions.value = Array.isArray(rawSessions) ? rawSessions : []
    } finally {
      loading.value = false
      loaded.value = true
    }
  }

  // Record a completed focus session (called when focus phase completes)
  function addSession(durationSec) {
    const sec = Math.max(0, Math.floor(Number(durationSec) || 0))
    if (sec <= 0) return
    const session = {
      date: today.value,
      durationSec: sec,
      completedAt: getLocalDateTimeStr(),
    }
    sessions.value.push(session)
    // Persist
    storage.setJson(STORAGE_KEYS.sessions, sessions.value)
  }

  // Check in: write today's total focus time to clock-in record
  async function checkIn() {
    if (hasCheckedToday.value) {
      throw new Error('\u4ECA\u65E5\u5DF2\u6253\u5361')
    }
    const studyTime = todayStudyTime.value
    if (studyTime <= 0) {
      throw new Error('\u4ECA\u65E5\u8FD8\u6CA1\u6709\u4E13\u6CE8\u8BB0\u5F55\uFF0C\u65E0\u6CD5\u6253\u5361')
    }
    const record = await clockService.addClock({
      date: today.value,
      studyTime,
      createTime: getLocalDateTimeStr(),
    })
    records.value.unshift(record)
    return record
  }

  return {
    sessions,
    records,
    today,
    todayStudyTime,
    hasCheckedToday,
    streakDays,
    loaded,
    loading,
    load,
    addSession,
    checkIn,
  }
}
