// 迭代1 工具函数：时间格式化与秒/分钟换算

// 数字补零（个位数前补 0）
export function pad2(n) {
  return String(n).padStart(2, '0')
}

// 秒 → "MM:SS"（如 1500 → "25:00"，65 → "01:05"，负数/NaN 归零）
export function formatMMSS(totalSec) {
  const sec = Math.max(0, Math.floor(Number(totalSec) || 0))
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${pad2(m)}:${pad2(s)}`
}

// 秒 → 分钟（向下取整）
export function secToMin(sec) {
  return Math.floor(Number(sec) / 60)
}

// 分钟 → 秒（向下取整，避免小数分钟）
export function minToSec(min) {
  return Math.floor(Number(min) * 60)
}
