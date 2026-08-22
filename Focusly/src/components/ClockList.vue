﻿﻿﻿<template>
  <section class="clock-list-section">
    <header class="clock-list-header">
      <h2 class="clock-list-title">{{ t.title }}</h2>
    </header>

    <div v-if="loading" class="loading">{{ t.loading }}</div>
    <div v-else-if="records.length === 0" class="empty">
      <p>{{ t.empty }}</p>
    </div>

    <div v-else class="clock-records">
      <div
        v-for="record in records"
        :key="record.date"
        class="clock-record"
        :class="{ 'is-today': record.date === today }"
      >
        <div class="record-date">
          <span class="date-main">{{ formatDate(record.date) }}</span>
          <span class="date-sub" v-if="record.date === today">{{ t.today }}</span>
        </div>
        <div class="record-study">
          <span class="study-time">{{ formatMinutesText(record.studyTime) }}</span>
          <span class="study-dot">.</span>
          <span class="study-desc">{{ t.focus }}</span>
        </div>
        <div class="record-check" v-if="record.createTime">
          <span class="check-time">{{ formatTime(record.createTime) }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { formatMinutesText } from '../utils/format.js'

// All Chinese UI text defined as Unicode escapes to ensure correct encoding
const t = {
  title: '\u6253\u5361\u8BB0\u5F55',
  loading: '\u52A0\u8F7D\u8BB0\u5F55\u4E2D\u2026',
  empty: '\u8FD8\u6CA1\u6709\u6253\u5361\u8BB0\u5F55\uFF0C\u5F00\u59CB\u4E13\u6CE8\u540E\u6253\u5361\u5427\uFF01',
  today: '\u4ECA\u5929',
  focus: '\u4E13\u6CE8',
}

defineProps({
  records: { type: Array, required: true },
  today: { type: String, required: true },
  loading: { type: Boolean, default: false },
})

// Format date: 2026-08-21 -> 08-21
function formatDate(dateStr) {
  if (!dateStr) return ''
  const parts = dateStr.split('-')
  if (parts.length === 3) return `${parts[1]}-${parts[2]}`
  return dateStr
}

// Format time: 2026-08-21 18:00:00 -> 18:00
function formatTime(dateTimeStr) {
  if (!dateTimeStr) return ''
  const parts = dateTimeStr.split(' ')
  if (parts.length === 2) {
    const timeParts = parts[1].split(':')
    if (timeParts.length >= 2) return `${timeParts[0]}:${timeParts[1]}`
  }
  return dateTimeStr
}
</script>

<style scoped>
.clock-list-section {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.clock-list-header {
  display: flex;
  align-items: center;
}

.clock-list-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  color: var(--text-h);
}

.loading {
  text-align: center;
  padding: 32px 0;
  color: var(--text);
  font-size: 0.9rem;
}

.empty {
  text-align: center;
  padding: 24px 16px;
  border: 1px dashed var(--border);
  border-radius: 12px;
  color: var(--text);
  font-size: 0.9rem;
}

.clock-records {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.clock-record {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 10px;
  transition: all 0.2s;
}

.clock-record:hover {
  border-color: rgba(229, 72, 77, 0.3);
}

.clock-record.is-today {
  border-color: var(--accent);
  background: linear-gradient(135deg, rgba(229, 72, 77, 0.06), rgba(255, 71, 87, 0.06));
}

.record-date {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 56px;
}

.date-main {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-h);
  font-variant-numeric: tabular-nums;
}

.date-sub {
  font-size: 0.7rem;
  color: var(--accent);
  font-weight: 500;
}

.record-study {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
}

.study-time {
  font-size: 1rem;
  font-weight: 600;
  color: var(--accent);
}

.study-dot {
  color: var(--border);
}

.study-desc {
  font-size: 0.8rem;
  color: var(--text);
}

.record-check {
  margin-left: auto;
}

.check-time {
  font-size: 0.8rem;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}
</style>
