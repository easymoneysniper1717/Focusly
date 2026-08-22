<template>
  <div class="controls">
    <button
      class="ctrl primary"
      :disabled="isFinished"
      @click="onToggle"
    >
      {{ isRunning ? '暂停' : '开始' }}
    </button>
    <button
      class="ctrl"
      :disabled="isIdle || isFinished"
      @click="onReset"
    >
      重置
    </button>
  </div>
</template>

<script setup>
// 控制按钮（纯展示 + emit start/pause/reset）
// - 开始/暂停 为同一按钮的 toggle；finished 时禁用（弹窗接管）
// - 重置 仅 idle 不可用
const props = defineProps({
  isRunning: { type: Boolean, default: false },
  isIdle: { type: Boolean, default: true },
  isFinished: { type: Boolean, default: false },
})
const emit = defineEmits(['start', 'pause', 'reset'])

function onToggle() {
  if (props.isRunning) emit('pause')
  else emit('start')
}
function onReset() {
  emit('reset')
}
</script>

<style scoped>
.controls {
  display: flex;
  gap: 12px;
  justify-content: center;
}
.ctrl {
  min-width: 96px;
  padding: 10px 18px;
  font-size: 1rem;
  border: 1px solid var(--border, rgba(0, 0, 0, 0.12));
  border-radius: 10px;
  background: var(--bg-elevated, #fff);
  color: var(--color-text, #111);
  cursor: pointer;
  transition: transform 0.05s ease, opacity 0.15s ease;
}
.ctrl:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.ctrl:not(:disabled):active {
  transform: scale(0.97);
}
.ctrl.primary {
  color: #fff;
  background: var(--phase-current, var(--phase-work));
  border-color: transparent;
}
</style>
