// Statistics composable
// - weekData: 7-day statistics list [{ date, studyTime }]
// - monthData: 30-day statistics list [{ date, studyTime }]
// - activeTab: 'week' | 'month'
// - weekSummary/monthSummary: { total, avg, max, activeDays }
// - switchTab: switch between week/month, lazy-load data (avoid duplicate requests)
// Design rationale: stats are aggregated from sessions (completed focus periods),
//   NOT from clock-in records - ensures stats visible even without checking in.

import { ref, computed } from 'vue'
import * as statService from '../services/statService.js'

export function useStat() {
  const weekData = ref([])
  const monthData = ref([])
  const loading = ref(false)
  const activeTab = ref('week')

  // Compute summary statistics from a data list
  // - total: total study time (minutes)
  // - avg: average per day (minutes, rounded)
  // - max: max study time in a single day (minutes)
  // - activeDays: number of days with studyTime > 0
  function computeSummary(data) {
    const list = Array.isArray(data) ? data : []
    const total = list.reduce((sum, item) => sum + (Number(item.studyTime) || 0), 0)
    const activeDays = list.filter((item) => (Number(item.studyTime) || 0) > 0).length
    const max = list.reduce((mx, item) => Math.max(mx, Number(item.studyTime) || 0), 0)
    const avg = list.length > 0 ? Math.round(total / list.length) : 0
    return { total, avg, max, activeDays }
  }

  const weekSummary = computed(() => computeSummary(weekData.value))
  const monthSummary = computed(() => computeSummary(monthData.value))

  // Load weekly statistics (7 consecutive days)
  async function loadWeekStat() {
    loading.value = true
    try {
      weekData.value = await statService.getWeekStat()
    } finally {
      loading.value = false
    }
  }

  // Load monthly statistics (30 consecutive days)
  async function loadMonthStat() {
    loading.value = true
    try {
      monthData.value = await statService.getMonthStat()
    } finally {
      loading.value = false
    }
  }

  // Switch tab and load corresponding data if not loaded yet
  async function switchTab(tab) {
    activeTab.value = tab
    if (tab === 'week' && weekData.value.length === 0) {
      await loadWeekStat()
    } else if (tab === 'month' && monthData.value.length === 0) {
      await loadMonthStat()
    }
  }

  // Load both datasets on init
  async function load() {
    await loadWeekStat()
    await loadMonthStat()
  }

  return {
    weekData,
    monthData,
    loading,
    activeTab,
    weekSummary,
    monthSummary,
    loadWeekStat,
    loadMonthStat,
    switchTab,
    load,
  }
}
