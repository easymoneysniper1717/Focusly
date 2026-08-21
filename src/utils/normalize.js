// 迭代1 工具函数：规范化 PomodoroSettings
// - 强制 Number + 取整（Math.trunc 处理小数）
// - 拒 NaN / 非正 → 回退默认
// - 钳制到 [min*60, max*60]
// - 剔除未知字段（前向兼容，未来加字段不破坏）
// - 永不抛错

import { DEFAULT_SETTINGS, DURATION_LIMITS } from './constants.js'

function normalizeDurationSec(value, fallbackSec) {
  const n = Math.trunc(Number(value))
  if (!Number.isFinite(n) || n <= 0) return fallbackSec
  const minSec = DURATION_LIMITS.min * 60
  const maxSec = DURATION_LIMITS.max * 60
  return Math.min(maxSec, Math.max(minSec, n))
}

export function normalizeSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  return {
    workDurationSec: normalizeDurationSec(
      src.workDurationSec,
      DEFAULT_SETTINGS.workDurationSec,
    ),
    breakDurationSec: normalizeDurationSec(
      src.breakDurationSec,
      DEFAULT_SETTINGS.breakDurationSec,
    ),
  }
}
