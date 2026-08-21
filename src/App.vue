<script setup>
// 入口：渲染番茄专注计时器 + 任务清单
import PomodoroTimer from './components/PomodoroTimer.vue'
import TaskList from './components/TaskList.vue'
</script>

<template>
  <div class="app-layout">
    <PomodoroTimer />
    <div class="app-divider"></div>
    <TaskList />
  </div>
</template>
