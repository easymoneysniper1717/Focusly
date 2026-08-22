import { ref, computed, onScopeDispose } from 'vue'
import { PHASE, TICK_INTERVAL_MS } from '../utils/constants.js'

/**
 * 倒计时状态机（时间戳驱动，漂移自校正）
 * - 每次 tick 重算 remainingMs = max(0, endTimestamp - Date.now())，不递减计数器
 * - 后台标签 setInterval 被节流也不漂移；回前台 visibilitychange 立即补 tick
 * @param {number} initialWorkSec  学习阶段秒数
 * @param {number} initialBreakSec 休息阶段秒数
 */
export function useCountdownTimer(initialWorkSec, initialBreakSec) {
  const workSec = ref(initialWorkSec)
  const breakSec = ref(initialBreakSec)
  const phase = ref(PHASE.WORK)
  const remainingMs = ref(workSec.value * 1000)
  const isRunning = ref(false)
  const isFinished = ref(false)

  let endTimestamp = 0
  let timer = null
  let onVisibilityChange = null

  // 当前阶段总时长（毫秒）
  const totalMs = computed(
    () => (phase.value === PHASE.WORK ? workSec.value : breakSec.value) * 1000,
  )
  // 显示用整秒（ceil：t=0 显 25:00，~1s 后跳 24:59）
  const totalSec = computed(() => Math.round(totalMs.value / 1000))
  const remainingSec = computed(() => Math.ceil(remainingMs.value / 1000))
  // 进度 0..1（已过时长 / 总时长；ring 随时间填充）
  const progress = computed(() => {
    const t = totalMs.value
    if (t <= 0) return 0
    return Math.min(1, Math.max(0, (t - remainingMs.value) / t))
  })
  // 仅 idle（未运行、未完成、剩余=总时长）时可改时长
  const isIdle = computed(
    () => !isRunning.value && !isFinished.value && remainingMs.value === totalMs.value,
  )

  function clearTimer() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function tick() {
    // 墙钟重算，自校正；上界 clamp 防时钟回拨
    const rem = Math.max(0, endTimestamp - Date.now())
    remainingMs.value = Math.min(totalMs.value, rem)
    if (rem <= 0) {
      isFinished.value = true
      isRunning.value = false
      clearTimer()
    }
  }

  function start() {
    if (isFinished.value) reset() // 已完成则先重置
    if (isRunning.value) return // 状态守卫：已在运行不重复启动
    endTimestamp = Date.now() + remainingMs.value
    isRunning.value = true
    clearTimer() // 先清避免双 tick
    timer = setInterval(tick, TICK_INTERVAL_MS)
    tick() // 立即触发一次，避免首个 tick 延迟
  }

  function pause() {
    if (!isRunning.value) return // 状态守卫
    isRunning.value = false
    // 锚定墙钟差值，精确保剩余
    remainingMs.value = Math.max(0, endTimestamp - Date.now())
    clearTimer()
  }

  function reset() {
    isRunning.value = false
    isFinished.value = false
    remainingMs.value = totalMs.value
    clearTimer()
  }

  function setDurations({ workSec: w, breakSec: b } = {}) {
    const wasIdle = isIdle.value
    if (w != null) workSec.value = w
    if (b != null) breakSec.value = b
    // 仅 idle 时把当前阶段 remaining 重置为新总时长
    if (wasIdle) {
      remainingMs.value = totalMs.value
    }
  }

  function switchPhase() {
    phase.value = phase.value === PHASE.WORK ? PHASE.BREAK : PHASE.WORK
    reset() // 切换并重置当前阶段（不自动 start）
  }

  // 回前台立即补一次 tick，避免回到前台后多等 250ms
  if (typeof document !== 'undefined') {
    onVisibilityChange = () => {
      if (!document.hidden) tick()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
  }

  onScopeDispose(() => {
    clearTimer()
    if (onVisibilityChange && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  })

  return {
    phase,
    remainingSec,
    remainingMs,
    isRunning,
    isFinished,
    totalSec,
    progress,
    isIdle,
    start,
    pause,
    reset,
    setDurations,
    switchPhase,
  }
}
