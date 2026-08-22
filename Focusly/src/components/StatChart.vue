<template>
  <section class="stat-chart">
    <header class="stat-header">
      <h2 class="stat-title">{{ t.overview }}</h2>
      <div class="stat-tabs">
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'week' }"
          @click="switchTab('week')"
        >{{ t.week }}</button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'month' }"
          @click="switchTab('month')"
        >{{ t.month }}</button>
      </div>
    </header>

    <div class="stat-summary" v-if="!loading">
      <div class="summary-item">
        <div class="summary-num">
          <span class="summary-value">{{ summary.total }}</span>
          <span class="summary-unit">{{ t.minute }}</span>
        </div>
        <span class="summary-label">{{ t.totalFocus }}</span>
      </div>
      <div class="summary-item">
        <div class="summary-num">
          <span class="summary-value">{{ summary.avg }}</span>
          <span class="summary-unit">{{ t.minute }}</span>
        </div>
        <span class="summary-label">{{ t.avgDaily }}</span>
      </div>
      <div class="summary-item">
        <div class="summary-num">
          <span class="summary-value">{{ summary.max }}</span>
          <span class="summary-unit">{{ t.minute }}</span>
        </div>
        <span class="summary-label">{{ t.maxDay }}</span>
      </div>
      <div class="summary-item">
        <div class="summary-num">
          <span class="summary-value">{{ summary.activeDays }}</span>
          <span class="summary-unit">{{ t.day }}</span>
        </div>
        <span class="summary-label">{{ t.activeDays }}</span>
      </div>
    </div>

    <div class="stat-chart-area">
      <div v-if="loading" class="stat-loading">{{ t.loading }}</div>
      <div v-else-if="summary.total === 0" class="stat-empty">{{ t.empty }}</div>
      <div v-else ref="chartRef" class="chart-container"></div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useStat } from '../composables/useStat.js'
import { formatMinutesText } from '../utils/format.js'

// All Chinese UI text defined as Unicode escapes to ensure correct encoding
const t = {
  overview: '\u7EDF\u8BA1\u6982\u89C8',
  week: '\u5468',
  month: '\u6708',
  totalFocus: '\u603B\u4E13\u6CE8',
  avgDaily: '\u65E5\u5747',
  maxDay: '\u6700\u9AD8\u5355\u65E5',
  activeDays: '\u6D3B\u8DC3\u5929\u6570',
  minute: '\u5206\u949F',
  day: '\u5929',
  loading: '\u52A0\u8F7D\u4E2D\u2026',
  empty: '\u6682\u65E0\u6570\u636E\uFF0C\u5B8C\u6210\u4E13\u6CE8\u540E\u67E5\u770B\u7EDF\u8BA1',
  focusDuration: '\u4E13\u6CE8\u65F6\u957F',
  date: '\u65E5\u671F',
}

const {
  weekData,
  monthData,
  loading,
  activeTab,
  weekSummary,
  monthSummary,
  load,
  switchTab,
} = useStat()

const chartRef = ref(null)
let chart = null

// Current visible data and summary based on active tab
const currentData = computed(() =>
  activeTab.value === 'week' ? weekData.value : monthData.value,
)

const summary = computed(() =>
  activeTab.value === 'week' ? weekSummary.value : monthSummary.value,
)

// Initialize chart after data loaded
onMounted(async () => {
  await load()
  await nextTick()
  initChart()
})

// Cleanup ECharts instance and resize listener
// Why must dispose()? ECharts instance holds Canvas + event listeners;
// not releasing on unmount causes memory leak, accumulates dead instances across navigations
function handleResize() {
  if (chart) chart.resize()
}

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (chart) {
    chart.dispose()
    chart = null
  }
})

window.addEventListener('resize', handleResize)

// Initialize ECharts instance
// Why not re-init on every update? init() rebuilds Canvas, causing flicker + perf cost.
// Use setOption(option, true) for incremental updates - instance reuse, no flicker.
function initChart() {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value)
  updateChart()
}

// Update chart: generate ECharts option from current data, tab, and chart type
// Uses chart.setOption(option, true) - second arg true = don't merge old option
// Why not re-init? Avoids Canvas rebuild flicker, better performance with instance reuse
function updateChart() {
  if (!chart || currentData.value.length === 0) return

  const isWeek = activeTab.value === 'week'
  // Format dates: 2026-08-21 -> 08-21
  const dates = currentData.value.map((item) => {
    const parts = item.date.split('-')
    return parts.length === 3 ? `${parts[1]}-${parts[2]}` : item.date
  })
  const values = currentData.value.map((item) => item.studyTime)

  const option = {
    grid: { left: 44, right: 16, top: 24, bottom: 32 },
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const p = params[0]
        return `${p.name}<br/>${t.focusDuration}: ${formatMinutesText(p.value)}`
      },
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: { color: '#6b6375', fontSize: 11, interval: isWeek ? 0 : 'auto' },
      axisLine: { lineStyle: { color: '#e5e4e7' } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#6b6375', fontSize: 11 },
      splitLine: { lineStyle: { color: '#e5e4e7' } },
    },
    series: [{
      type: isWeek ? 'bar' : 'line',
      data: values,
      smooth: !isWeek,
      itemStyle: {
        color: isWeek ? '#e5484d' : '#2ed573',
      },
      lineStyle: isWeek ? undefined : { width: 3 },
      areaStyle: isWeek ? undefined : {
        opacity: 0.15,
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(46, 213, 115, 0.4)' },
          { offset: 1, color: 'rgba(46, 213, 115, 0.02)' },
        ]),
      },
      barWidth: isWeek ? '50%' : undefined,
    }],
  }

  chart.setOption(option, true)
}

// React to data/tab changes: re-render chart
watch([currentData, activeTab], async () => {
  await nextTick()
  if (!chart && chartRef.value) {
    initChart()
  } else {
    updateChart()
    if (chart) chart.resize()
  }
})
</script>

<style scoped>
.stat-chart {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.stat-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
  color: var(--text-h);
}

.stat-tabs {
  display: flex;
  gap: 4px;
  padding: 3px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 10px;
}

.tab-btn {
  padding: 6px 18px;
  border: none;
  background: transparent;
  color: var(--text);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 7px;
  transition: all 0.2s;
  font-family: var(--sans);
}

.tab-btn.active {
  background: var(--accent);
  color: #fff;
}

.tab-btn:hover:not(.active) {
  background: var(--border);
}

.stat-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 10px;
}

.summary-num {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.summary-value {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--accent);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.summary-unit {
  font-size: 0.7rem;
  color: var(--text);
}

.summary-label {
  font-size: 0.7rem;
  color: var(--text);
}

.stat-chart-area {
  min-height: 260px;
  padding: 16px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-loading,
.stat-empty {
  color: var(--text);
  font-size: 0.9rem;
  text-align: center;
}

.chart-container {
  width: 100%;
  height: 240px;
}

@media (max-width: 480px) {
  .stat-chart,
  .stat-chart-area {
    max-width: 100%;
  }
  .stat-summary {
    grid-template-columns: repeat(2, 1fr);
  }
  .summary-value {
    font-size: 1.2rem;
  }
  .chart-container {
    height: 200px;
  }
  .stat-chart-area {
    min-height: 220px;
    padding: 12px;
  }
}
</style>
