// mock API 实现：以 LocalStorage 为后端
// - 模拟网络延迟（200–500ms）
// - 可用 localStorage['focusly:mock:throw']='1' 强制抛错，验证 service 回退链
import * as storage from '../utils/storage.js'
import { normalizeSettings } from '../utils/normalize.js'
import { STORAGE_KEYS } from '../utils/constants.js'

// 模拟网络延迟
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// mock 故障开关：开启时强制抛错
function shouldThrow() {
  return storage.getItem(STORAGE_KEYS.mockThrow) === '1'
}

export const timerApi = {
  // 读取设置：延迟 → 故障检查 → 读 LS → 空则抛 'empty' 信号给 service 走默认
  async getSettings() {
    await delay(200 + Math.random() * 300)
    if (shouldThrow()) throw new Error('mock-throw: getSettings')
    const raw = storage.getJson(STORAGE_KEYS.settings)
    if (!raw) throw new Error('mock-empty: settings not found')
    return normalizeSettings(raw)
  },
  // 保存设置：延迟 → 故障检查 → 规整后写 LS
  async saveSettings(settings) {
    await delay(200 + Math.random() * 300)
    if (shouldThrow()) throw new Error('mock-throw: saveSettings')
    const norm = normalizeSettings(settings)
    storage.setJson(STORAGE_KEYS.settings, norm)
    return norm
  },
}
