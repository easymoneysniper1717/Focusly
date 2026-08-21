<template>
  <div class="duration-input">
    <label class="di-label" :for="id">{{ label }}</label>
    <div class="di-field">
      <input
        :id="id"
        class="di-input"
        type="number"
        inputmode="numeric"
        :value="modelValue"
        :min="min"
        :max="max"
        step="1"
        :disabled="disabled"
        @input="onInput"
        @blur="onBlur"
      />
      <span class="di-unit">分钟</span>
    </div>
  </div>
</template>

<script setup>
import { useId } from 'vue'

// 时长输入（分钟，仅正整数；v-model 双向）
// - 输入即时校验：strip 非法、clamp 到 [min,max]、空串等 blur 回退 min
const props = defineProps({
  modelValue: { type: Number, required: true },
  label: { type: String, default: '' },
  min: { type: Number, default: 1 },
  max: { type: Number, default: 180 },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])
const id = useId()

function clamp(n) {
  return Math.min(props.max, Math.max(props.min, n))
}
function onInput(e) {
  const raw = e.target.value
  if (raw === '') return // 空串暂不回退，等 blur
  const n = parseInt(raw, 10)
  if (Number.isNaN(n)) return // 非法不 emit
  emit('update:modelValue', clamp(n))
}
function onBlur(e) {
  const raw = e.target.value
  if (raw === '' || Number.isNaN(parseInt(raw, 10))) {
    emit('update:modelValue', props.min) // 空/非法回退 min
  }
}
</script>

<style scoped>
.duration-input {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.di-label {
  font-size: 0.85rem;
  color: var(--color-text-soft, #888);
}
.di-field {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}
.di-input {
  width: 4.5em;
  padding: 6px 8px;
  font-size: 1rem;
  font-variant-numeric: tabular-nums;
  text-align: center;
  border: 1px solid var(--border, rgba(0, 0, 0, 0.12));
  border-radius: 8px;
  background: var(--bg-elevated, #fff);
  color: var(--color-text, #111);
}
.di-input:focus {
  outline: none;
  border-color: var(--phase-current, var(--accent, #646cff));
}
.di-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.di-unit {
  font-size: 0.85rem;
  color: var(--color-text-soft, #888);
}
</style>
