<template>
  <form class="task-form" @submit.prevent="onSubmit">
    <div class="form-row">
      <input
        v-model="content"
        type="text"
        class="input"
        :placeholder="isEditing ? '编辑任务内容…' : '添加新任务…'"
        maxlength="60"
        @input="onContentInput"
        ref="contentInput"
      />
      <button
        v-if="isEditing"
        type="button"
        class="btn btn-cancel"
        @click="onCancel"
      >
        取消
      </button>
      <button
        type="submit"
        class="btn btn-primary"
        :disabled="!canSubmit"
      >
        {{ isEditing ? '保存' : '添加' }}
      </button>
    </div>
    <textarea
      v-if="showDescription"
      v-model="description"
      class="textarea"
      placeholder="任务描述（可选）"
      maxlength="160"
      rows="2"
    ></textarea>
    <p v-if="error" class="error">{{ error }}</p>
  </form>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'

const props = defineProps({
  editTask: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['submit', 'cancel'])

const content = ref('')
const description = ref('')
const showDescription = ref(false)
const error = ref('')
const contentInput = ref(null)

const isEditing = computed(() => !!props.editTask)

const canSubmit = computed(() => {
  return content.value.trim().length > 0
})

watch(
  () => props.editTask,
  (task) => {
    if (task) {
      content.value = task.content || ''
      description.value = task.description || ''
      error.value = ''
      nextTick(() => {
        contentInput.value?.focus()
      })
    }
  },
  { immediate: true },
)

function onContentInput() {
  error.value = ''
}

function onSubmit() {
  const trimmed = content.value.trim()
  if (!trimmed) {
    error.value = '任务内容不能为空'
    return
  }
  if (trimmed.length > 60) {
    error.value = '任务内容不能超过 60 字符'
    return
  }

  const taskData = {
    content: trimmed,
    description: description.value.trim(),
  }

  if (isEditing.value) {
    emit('submit', {
      ...props.editTask,
      ...taskData,
    })
  } else {
    emit('submit', taskData)
    content.value = ''
    description.value = ''
    showDescription.value = false
  }
}

function onCancel() {
  emit('cancel')
}
</script>

<style scoped>
.task-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 480px;
}

.form-row {
  display: flex;
  gap: 8px;
}

.input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.95rem;
  color: var(--text-h);
  background: var(--bg);
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-bg);
}

.textarea {
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.9rem;
  color: var(--text-h);
  background: var(--bg);
  outline: none;
  resize: vertical;
  font-family: var(--sans);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.textarea:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-bg);
}

.btn {
  padding: 10px 20px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, opacity 0.2s;
  font-family: var(--sans);
  white-space: nowrap;
}

.btn-primary {
  background: var(--accent);
  color: #fff;
  border-color: transparent;
}

.btn-primary:hover:not(:disabled) {
  opacity: 0.9;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-cancel {
  background: var(--bg);
  color: var(--text);
}

.btn-cancel:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.error {
  font-size: 0.85rem;
  color: var(--phase-work);
  margin: 0;
  padding: 0 4px;
}
</style>
