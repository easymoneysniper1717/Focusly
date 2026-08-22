﻿﻿﻿// Mock API implementation: LocalStorage as backend
// - Simulate network latency (200-500ms)
// - Clock-in record operations: list / add
// - Duplicate prevention: only one check-in per day
import * as storage from '../utils/storage.js'
import { STORAGE_KEYS } from '../utils/constants.js'

// Simulate network latency
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Normalize clock record (ensure correct field types)
function normalizeClockRecord(record) {
  if (!record || typeof record !== 'object') return null
  return {
    date: String(record.date || ''),
    studyTime: Math.max(0, Number(record.studyTime) || 0),
    createTime: String(record.createTime || ''),
  }
}

// Normalize clock record list
function normalizeClockList(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map(normalizeClockRecord).filter(Boolean)
}

export const clockApi = {
  // Get clock-in record list
  async getList() {
    await delay(200 + Math.random() * 300)
    const raw = storage.getJson(STORAGE_KEYS.clock)
    return normalizeClockList(raw)
  },

  // Add clock-in record (duplicate prevention: only one per day)
  async add(record) {
    await delay(200 + Math.random() * 300)
    const list = normalizeClockList(storage.getJson(STORAGE_KEYS.clock))
    const normalized = normalizeClockRecord(record)
    if (!normalized) throw new Error('invalid record')

    // Duplicate prevention: check if record exists for the same day
    const exists = list.some((r) => r.date === normalized.date)
    if (exists) {
      throw new Error(`\u4ECA\u65E5\u5DF2\u6253\u5361\uFF08${normalized.date}\uFF09`)
    }

    list.unshift(normalized)
    storage.setJson(STORAGE_KEYS.clock, list)
    return normalized
  },
}
