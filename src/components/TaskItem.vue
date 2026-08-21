<template>
  <div class="task-item" :class="{ done: isDone }">
    <div
      class="task-checkbox"
      :title="isDone ? '标记为未完成' : '标记为已完成'"
      @click="onToggle"
    >
      <span v-if="isDone" class="check-icon">&#10003;</span>
    </div>

    <div class="task-content" @dblclick="onEdit">
      <div class="task-title">{{ task.content }}</div>
      <div v-if="task.description" class="task-desc">{{ task.description }}</div>
    </div>

    <div class="task-actions">
      <button
        class="action-btn"
        title="编辑"
        aria-label="编辑任务"
        @click="onEdit"
      >
        <span class="icon-edit" aria-hidden="true"></span>
      </button>
      <button
        class="action-btn danger"
        title="删除"
        aria-label="删除任务"
        @click="onDelete"
      >
        <span class="icon-delete" aria-hidden="true">&times;</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { TASK_STATUS } from '../utils/constants.js'

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['toggle', 'edit', 'delete'])

const isDone = computed(() => props.task.status === TASK_STATUS.DONE)

function onToggle() {
  emit('toggle', props.task.id)
}

function onEdit() {
  emit('edit', props.task)
}

function onDelete() {
  emit('delete', props.task.id)
}
</script>

<style scoped>
.task-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  transition: opacity 0.2s, border-color 0.2s, background 0.2s;
}

.task-item:hover {
  border-color: var(--accent-border);
}

.task-item.done {
  opacity: 0.55;
}

.task-item.done .task-title {
  text-decoration: line-through;
  color: var(--text);
}

.task-checkbox {
  width: 22px;
  height: 22px;
  border: 2px solid var(--border);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 0.2s, background 0.2s;
}

.task-checkbox:hover {
  border-color: var(--accent);
}

.done .task-checkbox {
  background: var(--accent);
  border-color: var(--accent);
}

.check-icon {
  color: #fff;
  font-size: 14px;
  font-weight: bold;
  line-height: 1;
}

.task-content {
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.task-title {
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-h);
  line-height: 1.4;
  word-break: break-word;
}

.task-desc {
  margin-top: 4px;
  font-size: 0.85rem;
  color: var(--text);
  line-height: 1.4;
  word-break: break-word;
}

.task-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.action-btn {
  width: 30px;
  height: 30px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--text);
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s, color 0.2s, border-color 0.2s;
}

.action-btn:hover {
  background: var(--accent-bg);
  color: var(--accent);
}

.action-btn.danger:hover {
  background: rgba(229, 72, 77, 0.1);
  color: var(--phase-work);
}

.icon-edit {
  display: inline-block;
  width: 14px;
  height: 14px;
  position: relative;
}

.icon-edit::before {
  content: '';
  position: absolute;
  top: 0;
  left: 3px;
  width: 2px;
  height: 10px;
  background: currentColor;
  border-radius: 1px;
  transform: rotate(-45deg);
  transform-origin: bottom center;
}

.icon-edit::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 2px;
  width: 4px;
  height: 4px;
  background: currentColor;
  transform: rotate(45deg);
  border-radius: 0 0 0 1px;
}

.icon-delete {
  font-size: 16px;
  font-weight: bold;
  line-height: 1;
}

@media (max-width: 480px) {
  .task-item {
    padding: 10px 12px;
    gap: 8px;
  }
  .task-title {
    font-size: 0.9rem;
  }
  .task-desc {
    font-size: 0.8rem;
  }
  .action-btn {
    width: 28px;
    height: 28px;
  }
}
</style>
