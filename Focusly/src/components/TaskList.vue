<template>
  <section class="task-list-section">
    <header class="task-header">
      <h2 class="task-title-bar">学习任务</h2>
      <div class="task-stats" v-if="tasks.length > 0">
        <span class="stat-item">
          <span class="stat-num">{{ pendingTasks.length }}</span> 待完成
        </span>
        <span class="stat-divider">·</span>
        <span class="stat-item done-stat">
          <span class="stat-num">{{ doneTasks.length }}</span> 已完成
        </span>
      </div>
    </header>

    <TaskForm
      v-if="!editingTask"
      @submit="onAdd"
    />
    <TaskForm
      v-else
      :edit-task="editingTask"
      @submit="onUpdate"
      @cancel="onCancelEdit"
    />

    <div v-if="loading" class="loading">加载任务中…</div>
    <div v-else-if="tasks.length === 0" class="empty">
      <p>还没有任务，添加一个开始学习吧！</p>
    </div>

    <div v-else class="task-groups">
      <div v-if="pendingTasks.length > 0" class="task-group">
        <h3 class="group-label">待完成 ({{ pendingTasks.length }})</h3>
        <ul class="task-items">
          <li v-for="task in pendingTasks" :key="task.id">
            <TaskItem
              :task="task"
              @toggle="toggleStatus"
              @edit="startEdit"
              @delete="removeTask"
            />
          </li>
        </ul>
      </div>

      <div v-if="doneTasks.length > 0" class="task-group">
        <h3 class="group-label">已完成 ({{ doneTasks.length }})</h3>
        <ul class="task-items">
          <li v-for="task in doneTasks" :key="task.id">
            <TaskItem
              :task="task"
              @toggle="toggleStatus"
              @edit="startEdit"
              @delete="removeTask"
            />
          </li>
        </ul>
      </div>
    </div>

    <footer v-if="tasks.length > 0" class="task-footer">
      <button
        class="btn btn-clear"
        :disabled="tasks.length === 0"
        @click="onClearAll"
      >
        清空全部
      </button>
    </footer>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import TaskForm from './TaskForm.vue'
import TaskItem from './TaskItem.vue'
import { useTasks } from '../composables/useTasks.js'

const {
  tasks,
  pendingTasks,
  doneTasks,
  loading,
  load,
  add,
  update,
  remove,
  clearAll,
  toggleStatus,
} = useTasks()

const editingTask = ref(null)

onMounted(() => {
  load()
})

async function onAdd(taskData) {
  await add(taskData)
}

async function onUpdate(taskData) {
  await update(taskData)
  editingTask.value = null
}

function startEdit(task) {
  editingTask.value = task
}

function onCancelEdit() {
  editingTask.value = null
}

async function removeTask(id) {
  if (window.confirm('确定删除这个任务吗？')) {
    await remove(id)
    if (editingTask.value?.id === id) {
      editingTask.value = null
    }
  }
}

async function onClearAll() {
  if (window.confirm('确定清空所有任务吗？此操作不可撤销。')) {
    await clearAll()
    editingTask.value = null
  }
}
</script>

<style scoped>
.task-list-section {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.task-title-bar {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  color: var(--text-h);
}

.task-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: var(--text);
}

.stat-num {
  font-weight: 600;
  color: var(--accent);
}

.done-stat .stat-num {
  color: var(--phase-break);
}

.stat-divider {
  color: var(--border);
}

.loading {
  text-align: center;
  padding: 32px 0;
  color: var(--text);
  font-size: 0.9rem;
}

.empty {
  text-align: center;
  padding: 32px 16px;
  border: 1px dashed var(--border);
  border-radius: 12px;
  color: var(--text);
  font-size: 0.9rem;
}

.task-groups {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.task-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.group-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.task-items {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.task-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}

.btn {
  padding: 8px 16px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, color 0.2s, opacity 0.2s;
  font-family: var(--sans);
}

.btn-clear {
  background: transparent;
  color: var(--phase-work);
  border-color: var(--border);
}

.btn-clear:hover:not(:disabled) {
  border-color: var(--phase-work);
  background: rgba(229, 72, 77, 0.08);
}

.btn-clear:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
