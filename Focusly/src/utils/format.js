﻿// 迭代1 工具函数：时间格式化与秒/分钟换算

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

// ========== 打卡相关工具函数 ==========

// 获取本地日期字符串（YYYY-MM-DD），使用本地时区，避免 toISOString() 东八区偏移
export function getLocalDateStr(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// 获取本地日期时间字符串（YYYY-MM-DD HH:mm:ss）
export function getLocalDateTimeStr(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const mi = String(date.getMinutes()).padStart(2, '0')
  const s = String(date.getSeconds()).padStart(2, '0')
  return `${y}-${m}-${d} ${h}:${mi}:${s}`
}

// 基于日期字符串计算偏移日期（单位：天），如 offsetDate('2026-08-21', -1) → '2026-08-20'
export function offsetDate(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + days)
  return getLocalDateStr(date)
}

// 分钟数 → 可读文本（如 25 → '25分钟'，90 → '1小时30分钟'，60 → '1小时'）
export function formatMinutesText(minutes) {
  const m = Math.max(0, Math.floor(Number(minutes) || 0))
  if (m === 0) return '0分钟'
  const h = Math.floor(m / 60)
  const rest = m % 60
  if (h > 0 && rest > 0) return `${h}小时${rest}分钟`
  if (h > 0) return `${h}小时`
  return `${rest}分钟`
}

/**
 * 计算连续打卡天数
 * @param {string[]} recordDates 已打卡日期数组（YYYY-MM-DD 格式，升序）
 * @returns {number} 连续天数
 * 规则：今天已打卡从今天往前数；今天未打卡从昨天往前数
 */
export function calcContinuousDays(recordDates) {
  if (!recordDates || recordDates.length === 0) return 0
  const today = getLocalDateStr()
  const dateSet = new Set(recordDates)

  // 决定起始日期
  let cursor = today
  if (!dateSet.has(today)) {
    cursor = offsetDate(today, -1) // 今天未打卡，从昨天开始
  }

  // 往前推算连续天数
  let streak = 0
  while (dateSet.has(cursor)) {
    streak++
    cursor = offsetDate(cursor, -1)
  }
  return streak
}
