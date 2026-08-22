﻿﻿﻿<script setup>
// 入口：渲染番茄专注计时器 + 任务清单 + 每日打卡 + 统计图表
import { onMounted } from 'vue'
import PomodoroTimer from './components/PomodoroTimer.vue'
import TaskList from './components/TaskList.vue'
import ClockCard from './components/ClockCard.vue'
import ClockList from './components/ClockList.vue'
import StatChart from './components/StatChart.vue'
import NetworkStatus from './components/NetworkStatus.vue'
import { useClock } from './composables/useClock.js'

const {
  records,
  today,
  todayStudyTime,
  hasCheckedToday,
  streakDays,
  loading: clockLoading,
  load: loadClock,
  addSession,
  checkIn,
} = useClock()

onMounted(() => {
  loadClock()
})

// 计时器专注阶段完成 → 记录 session
function onSessionCompleted(durationSec) {
  addSession(durationSec)
}
</script>

<template>
  <div class="app-layout">
    <PomodoroTimer @session-completed="onSessionCompleted" />
    <div class="app-divider"></div>
    <ClockCard
      :today="today"
      :today-study-time="todayStudyTime"
      :has-checked-today="hasCheckedToday"
      :streak-days="streakDays"
      :check-in-fn="checkIn"
    />
    <div class="app-divider"></div>
    <TaskList />
    <div class="app-divider"></div>
    <ClockList
      :records="records"
      :today="today"
      :loading="clockLoading"
    />
    <div class="app-divider"></div>
    <StatChart />
    <div class="app-divider"></div>
    <NetworkStatus />
  </div>
</template>
