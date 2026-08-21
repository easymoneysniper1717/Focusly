<template>
  <Transition name="modal">
    <div
      v-if="visible"
      class="modal-mask"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      @click.self="onClose"
    >
      <div class="modal-card">
        <div class="modal-emoji">{{ emoji }}</div>
        <h3 class="modal-title">{{ title }}</h3>
        <p class="modal-desc">{{ desc }}</p>
        <button class="modal-btn" :style="btnStyle" @click="onConfirm">
          {{ confirmText }}
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from 'vue'
import { PHASE } from '../utils/constants.js'

// 完成弹窗（纯展示 + emit confirm/close）
// - phase: 刚结束的是哪个阶段；按钮文案/颜色按「下一步将进入的阶段」展示
const props = defineProps({
  visible: { type: Boolean, default: false },
  phase: { type: String, default: PHASE.WORK },
})
const emit = defineEmits(['confirm', 'close'])

const isWork = computed(() => props.phase === PHASE.WORK)
const emoji = computed(() => (isWork.value ? '?' : '?'))
const title = computed(() => (isWork.value ? '专注完成！' : '休息结束！'))
const desc = computed(() =>
  isWork.value
    ? '一段专注已结束，起来活动一下吧'
    : '休息充足，准备进入下一轮专注',
)
const confirmText = computed(() => (isWork.value ? '开始休息' : '开始专注'))
// 按钮色 = 下一个阶段的色（work 完成→绿，break 完成→红）
const btnStyle = computed(() => ({
  '--phase-current': isWork.value ? 'var(--phase-break)' : 'var(--phase-work)',
}))
function onConfirm() {
  emit('confirm')
}
function onClose() {
  emit('close')
}
</script>

<style scoped>
.modal-mask {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.45);
  z-index: 50;
}
.modal-card {
  width: min(86vw, 360px);
  padding: 28px 24px;
  text-align: center;
  border-radius: 16px;
  background: var(--bg-elevated, #fff);
  color: var(--color-text, #111);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
}
.modal-emoji {
  font-size: 3rem;
  line-height: 1;
}
.modal-title {
  margin: 12px 0 6px;
  font-size: 1.25rem;
}
.modal-desc {
  margin: 0 0 20px;
  color: var(--color-text-soft, #888);
}
.modal-btn {
  width: 100%;
  padding: 10px 16px;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  color: #fff;
  background: var(--phase-current);
  cursor: pointer;
}
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
