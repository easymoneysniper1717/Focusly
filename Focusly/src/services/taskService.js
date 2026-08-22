// 服务编排层：任务管理三级回退链
//   getList:  mock API → 直读 LocalStorage → 空数组
//   add:      mock API → 直写 LocalStorage
//   update:   mock API → 直写 LocalStorage
//   remove:   mock API → 直写 LocalStorage
//   clearAll: mock API → 直写 LocalStorage
// 迭代2 换真实 HTTP API 时，回退链自然变为 HTTP → LS 缓存，本文件无需改动
import { taskApi } from '../api/taskApi.js'
import * as storage from '../utils/storage.js'
import { normalizeTask, normalizeTaskList } from '../utils/normalize.js'
import { STORAGE_KEYS } from '../utils/constants.js'

export async function getTaskList() {
  try {
    const list = await taskApi.getList()
    return normalizeTaskList(list)
  } catch {
    const raw = storage.getJson(STORAGE_KEYS.tasks)
    return normalizeTaskList(raw)
  }
}

export async function addTask(task) {
  const normalized = normalizeTask(task)
  try {
    const result = await taskApi.add(normalized)
    return normalizeTask(result)
  } catch {
    const list = normalizeTaskList(storage.getJson(STORAGE_KEYS.tasks))
    list.unshift(normalized)
    storage.setJson(STORAGE_KEYS.tasks, list)
    return normalized
  }
}

export async function updateTask(task) {
  const normalized = normalizeTask(task)
  try {
    const result = await taskApi.update(normalized)
    return normalizeTask(result)
  } catch {
    const list = normalizeTaskList(storage.getJson(STORAGE_KEYS.tasks))
    const idx = list.findIndex((t) => t.id === normalized.id)
    if (idx === -1) throw new Error(`task not found: ${normalized.id}`)
    list[idx] = normalized
    storage.setJson(STORAGE_KEYS.tasks, list)
    return normalized
  }
}

export async function removeTask(id) {
  try {
    await taskApi.remove(id)
    return true
  } catch {
    const list = normalizeTaskList(storage.getJson(STORAGE_KEYS.tasks))
    const idx = list.findIndex((t) => t.id === id)
    if (idx === -1) throw new Error(`task not found: ${id}`)
    list.splice(idx, 1)
    storage.setJson(STORAGE_KEYS.tasks, list)
    return true
  }
}

export async function clearAllTasks() {
  try {
    await taskApi.clearAll()
    return true
  } catch {
    storage.setJson(STORAGE_KEYS.tasks, [])
    return true
  }
}
