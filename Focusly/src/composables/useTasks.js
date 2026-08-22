import { ref, computed, onScopeDispose } from 'vue'
import * as taskService from '../services/taskService.js'
import { normalizeTask, normalizeTaskList } from '../utils/normalize.js'
import { TASK_STATUS } from '../utils/constants.js'

// 任务管理 composable：对接 taskService 三级回退
// - tasks: ref 任务列表
// - add / update / remove / clearAll: 经 service 操作
// - toggleStatus: 切换完成状态
// - load: 挂载时拉取列表

export function useTasks() {
  const tasks = ref([])
  const loaded = ref(false)
  const loading = ref(false)

  // 按状态过滤
  const pendingTasks = computed(() =>
    tasks.value.filter((t) => t.status === TASK_STATUS.PENDING),
  )
  const doneTasks = computed(() =>
    tasks.value.filter((t) => t.status === TASK_STATUS.DONE),
  )

  async function load() {
    loading.value = true
    try {
      const list = await taskService.getTaskList()
      tasks.value = normalizeTaskList(list)
    } finally {
      loading.value = false
      loaded.value = true
    }
  }

  async function add(taskData) {
    const normalized = normalizeTask({
      id: String(Date.now()),
      status: TASK_STATUS.PENDING,
      createTime: new Date().toISOString(),
      ...taskData,
    })
    const result = await taskService.addTask(normalized)
    tasks.value.unshift(normalizeTask(result))
    return result
  }

  async function update(taskData) {
    const normalized = normalizeTask(taskData)
    const result = await taskService.updateTask(normalized)
    const idx = tasks.value.findIndex((t) => t.id === normalized.id)
    if (idx !== -1) {
      tasks.value[idx] = normalizeTask(result)
    }
    return result
  }

  async function remove(id) {
    await taskService.removeTask(id)
    tasks.value = tasks.value.filter((t) => t.id !== id)
  }

  async function clearAll() {
    await taskService.clearAllTasks()
    tasks.value = []
  }

  async function toggleStatus(id) {
    const task = tasks.value.find((t) => t.id === id)
    if (!task) return
    const newStatus =
      task.status === TASK_STATUS.DONE ? TASK_STATUS.PENDING : TASK_STATUS.DONE
    await update({ ...task, status: newStatus })
  }

  return {
    tasks,
    pendingTasks,
    doneTasks,
    loaded,
    loading,
    load,
    add,
    update,
    remove,
    clearAll,
    toggleStatus,
  }
}
