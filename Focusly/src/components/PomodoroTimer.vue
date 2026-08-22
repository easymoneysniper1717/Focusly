﻿﻿﻿<template>
  <main class="pomodoro" :data-phase="phase" :style="phaseStyle">
    <div class="phase-tag">{{ phaseLabel }}</div>

    <CircularProgress
      :progress="progress"
      :phase="phase"
      :size="300"
      :stroke="18"
    >
      <div class="time-display">{{ formatMMSS(remainingSec) }}</div>
      <div class="time-sub">{{ phaseLabel }} · {{ statusText }}</div>
    </CircularProgress>

    <TimerControls
      :is-running="isRunning"
      :is-idle="isIdle"
      :is-finished="isFinished"
      @start="start"
      @pause="pause"
      @reset="reset"
    />

    <div v-if="loaded" class="settings">
      <DurationInput
        :model-value="workMin"
        label="专注时长"
        :disabled="!isIdle"
        @update:model-value="setWorkMin"
      />
      <DurationInput
        :model-value="breakMin"
        label="休息时长"
        :disabled="!isIdle"
        @update:model-value="setBreakMin"
      />
    </div>
    <p v-else class="loading">载入设置中…</p>

    <FinishModal
      :visible="isFinished"
      :phase="phase"
      @confirm="onFinishConfirm"
      @close="onFinishClose"
    />
  </main>
</template>

<script setup>
import { computed, watch, onMounted } from 'vue'
import CircularProgress from './CircularProgress.vue'
import DurationInput from './DurationInput.vue'
import FinishModal from './FinishModal.vue'
import TimerControls from './TimerControls.vue'
import { useCountdownTimer } from '../composables/useCountdownTimer.js'
import { useSettings } from '../composables/useSettings.js'
import { usePageTitle, BASE_TITLE } from '../composables/usePageTitle.js'
import { formatMMSS } from '../utils/format.js'
import { PHASE, PHASE_LABEL } from '../utils/constants.js'

const emit = defineEmits(['session-completed'])

// 设置（分钟）+ 倒计时状态机
const { workMin, breakMin, loaded, setWorkMin, setBreakMin, load } =
  useSettings()
const {
  phase,
  remainingSec,
  isRunning,
  isIdle,
  isFinished,
  progress,
  start,
  pause,
  reset,
  setDurations,
  switchPhase,
} = useCountdownTimer(workMin.value * 60, breakMin.value * 60)

// 载入设置（触发 service 三级回退）
onMounted(() => {
  load()
})

// 设置变化 → 同步计时器（仅 idle 时 setDurations 会重置 remaining）
watch([workMin, breakMin], () => {
  setDurations({
    workSec: workMin.value * 60,
    breakSec: breakMin.value * 60,
  })
})

const phaseLabel = computed(() => PHASE_LABEL[phase.value] || '')
const statusText = computed(() => {
  if (isRunning.value) return '进行中'
  if (isFinished.value) return '已完成'
  return '待开始'
})
// 容器根设 --phase-current，级联给 TimerControls 主按钮 / phase-tag
const phaseStyle = computed(() => ({
  '--phase-current':
    phase.value === PHASE.WORK ? 'var(--phase-work)' : 'var(--phase-break)',
}))

// 页面标题：MM:SS | 阶段 | Focusly
usePageTitle(
  computed(
    () =>
      `${formatMMSS(remainingSec.value)} | ${phaseLabel.value} | ${BASE_TITLE}`,
  ),
)

// 弹窗确认 → 进入下一阶段（switchPhase 内部 reset，清 isFinished）
function onFinishConfirm() {
  // 专注阶段完成 → 发出 session-completed 事件，携带工作时长
  if (phase.value === PHASE.WORK) {
    emit('session-completed', workMin.value * 60)
  }
  switchPhase()
}
// 关闭弹窗（点遮罩）→ 仅 reset，留在当前阶段
function onFinishClose() {
  reset()
}
</script>

<style scoped>
.phase-tag {
  font-size: 0.9rem;
  letter-spacing: 0.12em;
  color: var(--phase-current, var(--text));
  text-transform: uppercase;
}
.time-display {
  font-family: var(--mono);
  font-size: 3.2rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text-h);
  line-height: 1;
}
.time-sub {
  margin-top: 6px;
  font-size: 0.85rem;
  color: var(--text);
}
.settings {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
  justify-content: center;
}
.loading {
  color: var(--text);
  font-size: 0.9rem;
}
</style>
