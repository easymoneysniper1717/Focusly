<template>
  <section class="clock-card">
    <header class="clock-header">
      <h2 class="clock-title">{{ t.title }}</h2>
      <div class="streak-badge" :class="{ active: streakDays > 0 }">
        <span class="streak-icon">{{ t.fire }}</span>
        <span class="streak-num">{{ streakDays }}</span>
        <span class="streak-unit">{{ t.streakUnit }}</span>
      </div>
    </header>

    <div class="clock-body">
      <div class="today-info">
        <div class="today-date">{{ today }}</div>
        <div class="today-study">
          <span class="study-value">{{ todayStudyTime }}</span>
          <span class="study-unit">{{ t.minute }}</span>
          <span class="study-label">{{ t.todayFocus }}</span>
        </div>
      </div>

      <button
        class="btn btn-clock"
        :class="{
          'btn-done': hasCheckedToday,
          'btn-disabled': todayStudyTime === 0 && !hasCheckedToday
        }"
        :disabled="hasCheckedToday || todayStudyTime === 0"
        @click="onCheckIn"
      >
        <span v-if="hasCheckedToday">{{ t.checked }}</span>
        <span v-else-if="todayStudyTime === 0">{{ t.noRecord }}</span>
        <span v-else>{{ t.checkIn }}</span>
      </button>

      <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>
      <p v-if="successMsg" class="success-msg">{{ successMsg }}</p>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { formatMinutesText } from '../utils/format.js'

// All Chinese UI text defined as Unicode escapes to ensure correct encoding
const t = {
  title: '\u6BCF\u65E5\u6253\u5361',
  fire: '\uD83D\uDD25',
  streakUnit: '\u5929\u8FDE\u7EED',
  minute: '\u5206\u949F',
  todayFocus: '\u4ECA\u65E5\u4E13\u6CE8',
  checked: '\u2705 \u4ECA\u65E5\u5DF2\u6253\u5361',
  noRecord: '\u8FD8\u6CA1\u6709\u4E13\u6CE8\u8BB0\u5F55',
  checkIn: '\u7ACB\u5373\u6253\u5361',
  successPrefix: '\u6253\u5361\u6210\u529F\uFF01\u4ECA\u65E5\u4E13\u6CE8 ',
  failMsg: '\u6253\u5361\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5',
}

const props = defineProps({
  today: { type: String, required: true },
  todayStudyTime: { type: Number, required: true },
  hasCheckedToday: { type: Boolean, required: true },
  streakDays: { type: Number, required: true },
  checkInFn: { type: Function, required: true },
})

const errorMsg = ref('')
const successMsg = ref('')

async function onCheckIn() {
  errorMsg.value = ''
  successMsg.value = ''
  try {
    await props.checkInFn()
    successMsg.value = t.successPrefix + formatMinutesText(props.todayStudyTime)
    setTimeout(() => { successMsg.value = '' }, 3000)
  } catch (e) {
    errorMsg.value = e.message || t.failMsg
    setTimeout(() => { errorMsg.value = '' }, 3000)
  }
}
</script>

<style scoped>
.clock-card {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
}

.clock-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.clock-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  color: var(--text-h);
}

.streak-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 20px;
  font-size: 0.85rem;
  color: var(--text);
  transition: all 0.3s;
}

.streak-badge.active {
  background: linear-gradient(135deg, rgba(255, 152, 0, 0.12), rgba(255, 87, 34, 0.12));
  border-color: rgba(255, 152, 0, 0.4);
  color: #ff6f00;
}

.streak-icon {
  font-size: 1rem;
}

.streak-num {
  font-weight: 700;
  font-size: 1rem;
}

.streak-unit {
  font-size: 0.8rem;
}

.clock-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 12px;
  align-items: center;
}

.today-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.today-date {
  font-size: 0.85rem;
  color: var(--text);
  letter-spacing: 0.05em;
}

.today-study {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.study-value {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--accent);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.study-unit {
  font-size: 1rem;
  color: var(--text);
}

.study-label {
  font-size: 0.8rem;
  color: var(--text);
  margin-left: 4px;
}

.btn {
  padding: 12px 32px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: var(--sans);
  border: none;
}

.btn-clock {
  background: linear-gradient(135deg, var(--phase-work), #ff4757);
  color: #fff;
  min-width: 160px;
}

.btn-clock:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(255, 72, 77, 0.3);
}

.btn-clock:active:not(:disabled) {
  transform: translateY(0);
}

.btn-clock:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-done {
  background: linear-gradient(135deg, var(--phase-break), #2ed573) !important;
}

.btn-disabled {
  background: var(--border) !important;
  cursor: not-allowed;
}

.error-msg {
  margin: 0;
  font-size: 0.85rem;
  color: var(--phase-work);
  text-align: center;
}

.success-msg {
  margin: 0;
  font-size: 0.85rem;
  color: var(--phase-break);
  text-align: center;
}
</style>
