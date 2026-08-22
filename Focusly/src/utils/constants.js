﻿﻿﻿// 迭代1 工具常量：默认时长、命名空间、限制、阶段枚举、tick 间隔

// 默认时长（秒）：学习 25 分钟 / 休息 5 分钟
export const DEFAULT_WORK_SEC = 25 * 60 // 1500
export const DEFAULT_BREAK_SEC = 5 * 60 // 300

/**
 * 规范化 PomodoroSettings schema（API 层一律用秒，UI 做分钟换算）
 * 预留扩展字段（迭代1 不写入，但定义以便后续不破坏 schema）：
 *   - schemaVersion: 1   // 未来迁移
 *   - lastUpdatedAt: 0   // 未来：最后更新时间戳
 *   - sessions: []        // 未来：{ startedAt, endedAt, phase, durationSec }
 */
export const DEFAULT_SETTINGS = {
  workDurationSec: DEFAULT_WORK_SEC,
  breakDurationSec: DEFAULT_BREAK_SEC,
}

// LocalStorage 命名空间
export const STORAGE_KEYS = {
  settings: 'focusly:timer:settings',
  mockThrow: 'focusly:mock:throw', // mock 故障开关，用于验证回退链
  tasks: 'focusly:tasks',
  clock: 'focusly:clock:records', // 打卡记录
  sessions: 'focusly:timer:sessions', // 已完成的专注时段
}

// 时长上下限（分钟）：仅允许正整数，超范围钳制到边界
export const DURATION_LIMITS = {
  min: 1,
  max: 180,
}

// 阶段枚举与文案
export const PHASE = {
  WORK: 'work',
  BREAK: 'break',
}
export const PHASE_LABEL = {
  work: '专注',
  break: '休息',
}

// tick 间隔（毫秒）：250ms 让圆环平滑
export const TICK_INTERVAL_MS = 250

// 任务相关常量
export const TASK_STATUS = {
  PENDING: '0',
  DONE: '1'
}

export const TASK_STATUS_LABEL = {
  '0': '未完成',
  '1': '已完成'
}

export const TASK_LIMITS = {
  contentMax: 60,
  descriptionMax: 160
}
