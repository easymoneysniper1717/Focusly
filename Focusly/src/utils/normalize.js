﻿﻿﻿// 迭代1 工具函数：规范化 PomodoroSettings + 迭代2 任务数据
// - 强制 Number + 取整（Math.trunc 处理小数）
// - 拒 NaN / 非正 → 回退默认
// - 钳制到 [min*60, max*60]
// - 剔除未知字段（前向兼容，未来加字段不破坏）
// - 永不抛错

import { DEFAULT_SETTINGS, DURATION_LIMITS, TASK_STATUS, TASK_LIMITS } from './constants.js'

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

// —— 任务数据规范化 ——

function clampStr(str, maxLen) {
  if (typeof str !== 'string') return ''
  return str.slice(0, maxLen)
}

export function normalizeTask(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const id = typeof src.id === 'string' && src.id.length > 0 ? src.id : String(Date.now())
  const status = src.status === TASK_STATUS.DONE ? TASK_STATUS.DONE : TASK_STATUS.PENDING
  return {
    id,
    content: clampStr(src.content, TASK_LIMITS.contentMax),
    description: clampStr(src.description, TASK_LIMITS.descriptionMax),
    status,
    createTime: typeof src.createTime === 'string' ? src.createTime : new Date().toISOString(),
  }
}

export function normalizeTaskList(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map(normalizeTask)
}

// —— 打卡数据规范化 ——

export function normalizeClockRecord(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const studyTime = Math.max(0, Math.floor(Number(src.studyTime) || 0))
  return {
    date: typeof src.date === 'string' ? src.date : '',
    studyTime,
    createTime: typeof src.createTime === 'string' ? src.createTime : '',
  }
}

export function normalizeClockList(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map(normalizeClockRecord).filter((r) => r.date !== '')
}

// —— 统计数据规范化 ——

// 规范化统计项（StatisticItem: { date, studyTime }）
export function normalizeStatItem(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const studyTime = Math.max(0, Math.floor(Number(src.studyTime) || 0))
  return {
    date: typeof src.date === 'string' ? src.date : '',
    studyTime,
  }
}

// 规范化统计列表（过滤掉无日期的项）
export function normalizeStatList(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map(normalizeStatItem).filter((r) => r.date !== '')
}
