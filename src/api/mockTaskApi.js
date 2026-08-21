// Mock API 实现：以 LocalStorage 为后端
// - 模拟网络延迟（200-500ms）
// - 任务列表操作：list / add / update / delete
import * as storage from '../utils/storage.js'
import { normalizeTask, normalizeTaskList } from '../utils/normalize.js'
import { STORAGE_KEYS } from '../utils/constants.js'

// 模拟网络延迟
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const taskApi = {
  // 获取任务列表
  async getList() {
    await delay(200 + Math.random() * 300)
    const raw = storage.getJson(STORAGE_KEYS.tasks)
    return normalizeTaskList(raw)
  },

  // 新增任务
  async add(task) {
    await delay(200 + Math.random() * 300)
    const list = normalizeTaskList(storage.getJson(STORAGE_KEYS.tasks))
    const normalized = normalizeTask(task)
    list.unshift(normalized)
    storage.setJson(STORAGE_KEYS.tasks, list)
    return normalized
  },

  // 更新任务
  async update(task) {
    await delay(200 + Math.random() * 300)
    const list = normalizeTaskList(storage.getJson(STORAGE_KEYS.tasks))
    const idx = list.findIndex((t) => t.id === task.id)
    if (idx === -1) throw new Error(`task not found: ${task.id}`)
    const updated = normalizeTask({ ...list[idx], ...task })
    list[idx] = updated
    storage.setJson(STORAGE_KEYS.tasks, list)
    return updated
  },

  // 删除任务
  async remove(id) {
    await delay(200 + Math.random() * 300)
    const list = normalizeTaskList(storage.getJson(STORAGE_KEYS.tasks))
    const idx = list.findIndex((t) => t.id === id)
    if (idx === -1) throw new Error(`task not found: ${id}`)
    list.splice(idx, 1)
    storage.setJson(STORAGE_KEYS.tasks, list)
  },

  // 清空所有任务
  async clearAll() {
    await delay(200 + Math.random() * 300)
    storage.setJson(STORAGE_KEYS.tasks, [])
  },
}
