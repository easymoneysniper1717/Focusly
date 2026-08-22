// 服务编排层：三级回退链
//   loadSettings: mock API → 直读 LocalStorage → 默认值
//   saveSettings: mock API → 直写 LocalStorage
// 迭代2 换真实 HTTP API 时，回退链自然变为 HTTP → LS 缓存 → 默认，本文件无需改动
import { timerApi } from '../api/timerApi.js'
import * as storage from '../utils/storage.js'
import { normalizeSettings } from '../utils/normalize.js'
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../utils/constants.js'

export async function loadSettings() {
  // 1) 尝试 mock API
  try {
    const s = await timerApi.getSettings()
    if (s) return normalizeSettings(s)
    throw new Error('empty')
  } catch {
    // 2) 回退：直读 LocalStorage（绕过延迟/故障）
    const raw = storage.getJson(STORAGE_KEYS.settings)
    if (raw) return normalizeSettings(raw)
    // 3) 仍空：默认值
    return normalizeSettings(DEFAULT_SETTINGS)
  }
}

export async function saveSettings(settings) {
  const norm = normalizeSettings(settings)
  // 1) 尝试 mock API
  try {
    await timerApi.saveSettings(norm)
    return norm
  } catch {
    // 2) 回退：直写 LocalStorage
    if (!storage.setJson(STORAGE_KEYS.settings, norm)) {
      console.warn(
        '[timerService] saveSettings: mock API 与 LocalStorage 均失败，设置未持久化',
      )
    }
    return norm
  }
}
