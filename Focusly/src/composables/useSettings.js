import { ref, watch, onScopeDispose, nextTick } from 'vue'
import { loadSettings, saveSettings } from '../services/timerService.js'
import { DEFAULT_SETTINGS, DURATION_LIMITS } from '../utils/constants.js'

// 设置 composable：对接 timerService 三级回退
// - UI 用分钟（workMin/breakMin），存储用秒（service schema）
// - load(): 拉取设置（秒→分钟），加载阶段 suppressSave 抑制回写
// - watch workMin/breakMin → 防抖 400ms 持久化（分钟→秒）
// - setWorkMin/setBreakMin: 带钳制（1..180）赋值

const SEC_PER_MIN = 60
const DEBOUNCE_MS = 400

export function useSettings() {
  const workMin = ref(
    Math.round(DEFAULT_SETTINGS.workDurationSec / SEC_PER_MIN),
  )
  const breakMin = ref(
    Math.round(DEFAULT_SETTINGS.breakDurationSec / SEC_PER_MIN),
  )
  const loaded = ref(false)
  let suppressSave = false
  let debounceTimer = null

  function clampMin(v) {
    const n = Math.round(Number(v))
    if (!Number.isFinite(n) || n < DURATION_LIMITS.min) return DURATION_LIMITS.min
    return Math.min(DURATION_LIMITS.max, n)
  }

  function setWorkMin(v) {
    workMin.value = clampMin(v)
  }
  function setBreakMin(v) {
    breakMin.value = clampMin(v)
  }

  async function load() {
    suppressSave = true
    try {
      const s = await loadSettings()
      workMin.value = clampMin(s.workDurationSec / SEC_PER_MIN)
      breakMin.value = clampMin(s.breakDurationSec / SEC_PER_MIN)
    } finally {
      loaded.value = true
      await nextTick() // 让加载期间的 watch 微任务在 suppressSave=true 下被跳过
      suppressSave = false
    }
  }

  async function persist() {
    await saveSettings({
      workDurationSec: workMin.value * SEC_PER_MIN,
      breakDurationSec: breakMin.value * SEC_PER_MIN,
    })
  }

  watch([workMin, breakMin], () => {
    if (suppressSave || !loaded.value) return
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(persist, DEBOUNCE_MS)
  })

  function save() {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
      debounceTimer = null
    }
    return persist()
  }
  function reload() {
    return load()
  }

  onScopeDispose(() => {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
      debounceTimer = null
    }
  })

  return {
    workMin,
    breakMin,
    loaded,
    setWorkMin,
    setBreakMin,
    load,
    save,
    reload,
  }
}
