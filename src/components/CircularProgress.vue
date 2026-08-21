<template>
  <div class="progress" :style="ringStyle">
    <svg
      class="ring"
      :width="size"
      :height="size"
      :viewBox="`0 0 ${size} ${size}`"
      role="img"
      :aria-label="ariaLabel"
    >
      <circle
        class="track"
        :cx="half"
        :cy="half"
        :r="r"
        :stroke-width="stroke"
        fill="none"
      />
      <circle
        class="bar"
        :cx="half"
        :cy="half"
        :r="r"
        :stroke-width="stroke"
        fill="none"
        :stroke-dasharray="circ"
        :stroke-dashoffset="offset"
        :transform="`rotate(-90 ${half} ${half})`"
      />
    </svg>
    <div class="center"><slot /></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { PHASE, PHASE_LABEL } from '../utils/constants.js'

// 圆形进度环（纯展示）
// - progress: 0..1（已过时长/总时长，ring 随时间填充）
// - phase: 决定 ring 颜色（work 红 / break 绿）
const props = defineProps({
  progress: { type: Number, required: true },
  phase: { type: String, default: PHASE.WORK },
  size: { type: Number, default: 280 },
  stroke: { type: Number, default: 16 },
})

const half = computed(() => props.size / 2)
const r = computed(() => Math.max(1, (props.size - props.stroke) / 2))
const circ = computed(() => 2 * Math.PI * r.value)
const offset = computed(() => {
  const p = Math.min(1, Math.max(0, props.progress))
  return circ.value * (1 - p)
})
// 叶子自给自足：由 phase prop 推出当前阶段色，不依赖容器 data-phase 级联
const ringStyle = computed(() => ({
  '--phase-current':
    props.phase === PHASE.WORK ? 'var(--phase-work)' : 'var(--phase-break)',
}))
const ariaLabel = computed(() => `${PHASE_LABEL[props.phase] || ''}进度`)
</script>

<style scoped>
.progress {
  position: relative;
  display: inline-grid;
  place-items: center;
}
.ring {
  display: block;
}
.track {
  stroke: var(--ring-track, rgba(127, 127, 127, 0.18));
}
.bar {
  stroke: var(--phase-current);
  stroke-linecap: round;
  transition: stroke-dashoffset 0.25s linear;
}
.center {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  text-align: center;
}
</style>
