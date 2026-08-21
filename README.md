# Focusly 番茄专注学习时钟

Focusly 是一个基于 Vue 3 + Vite 的番茄专注学习应用，支持学习/休息计时、任务管理、学习打卡记录与学习数据统计。

## 技术栈

- **Vue 3** (Composition API + `<script setup>`)
- **Vite** 前端构建
- **Axios** HTTP 请求
- **ECharts** 数据可视化
- **LocalStorage** 本地持久化
- **纯 CSS** 样式

## 项目结构

```
src/
├── App.vue              # 根组件
├── main.js              # 入口
├── style.css            # 全局样式
├── api/                 # API 契约层
│   ├── timerApi.js      # 计时器 API（导出实现）
│   ├── mockTimerApi.js  # Mock 实现
│   ├── taskApi.js       # 任务 API（导出实现）
│   └── mockTaskApi.js   # Mock 实现
├── services/            # 服务编排层（三级回退链）
│   ├── timerService.js
│   └── taskService.js
├── composables/         # 组合式函数
│   ├── useCountdownTimer.js
│   ├── useSettings.js
│   ├── usePageTitle.js
│   └── useTasks.js
├── components/          # Vue 单文件组件
│   ├── PomodoroTimer.vue
│   ├── CircularProgress.vue
│   ├── DurationInput.vue
│   ├── FinishModal.vue
│   ├── TimerControls.vue
│   ├── TaskForm.vue
│   ├── TaskItem.vue
│   └── TaskList.vue
└── utils/               # 工具函数
    ├── constants.js
    ├── format.js
    ├── storage.js
    └── normalize.js
```

## API 接口规范

### 统一响应格式

所有接口返回以下结构：

```json
{
  "code": 200,
  "msg": "操作成功",
  "data": {}
}
```

| 字段 | 类型 | 含义 |
|------|------|------|
| code | integer | 状态码，200 表示成功 |
| msg | string | 响应消息 |
| data | any | 具体数据，可为对象、数组或 null |

### 响应模型

| 模型 | 结构 | 说明 |
|------|------|------|
| TimerConfigResponse | `{ code, msg, data: TimerConfig }` | 计时器配置响应 |
| TaskResponse | `{ code, msg, data: Task }` | 单条任务响应 |
| TaskListResponse | `{ code, msg, data: Task[] }` | 任务列表响应 |
| ClockResponse | `{ code, msg, data: ClockRecord }` | 打卡记录响应 |
| ClockListResponse | `{ code, msg, data: ClockRecord[] }` | 打卡列表响应 |
| StatisticListResponse | `{ code, msg, data: StatisticItem[] }` | 统计列表响应 |
| EmptyResponse | `{ code, msg, data: null }` | 删除等空响应 |

### 数据模型

#### TimerConfig（计时器配置）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| studyDuration | integer | 是 | 学习时长（分钟），默认 25，范围 1~180 |
| restDuration | integer | 是 | 休息时长（分钟），默认 5，范围 1~60 |

#### Task（学习任务）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 唯一标识（时间戳生成） |
| content | string | 是 | 任务内容，最大 60 字符 |
| description | string | 否 | 任务描述，最大 160 字符 |
| status | string | 是 | 状态："0"(未完成) / "1"(已完成) |
| createTime | string | 是 | 创建时间，date-time 格式 |

#### ClockRecord（打卡记录）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| date | string | 是 | 日期，YYYY-MM-DD 格式 |
| studyTime | integer | 是 | 学习时长（分钟），最小 0 |
| createTime | string | 是 | 创建时间，date-time 格式 |

#### StatisticItem（统计项）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| date | string | 是 | 日期，YYYY-MM-DD 格式 |
| studyTime | integer | 是 | 学习时长（分钟），最小 0 |

### 接口清单

#### 计时器配置

| 方法 | 路径 | 请求 | 响应 |
|------|------|------|------|
| GET | `/timer/config` | 无 | TimerConfigResponse |
| PUT | `/timer/config` | JSON Body: `{ studyDuration, restDuration }` | TimerConfigResponse |

#### 任务管理

| 方法 | 路径 | 请求 | 响应 |
|------|------|------|------|
| GET | `/task/list` | 无 | TaskListResponse |
| POST | `/task/add` | JSON Body: `{ id, content, description, status, createTime }` | TaskResponse |
| PUT | `/task/update` | JSON Body: `{ id, content, description, status, createTime }` | TaskResponse |
| DELETE | `/task/delete` | Query: `id=xxx` | EmptyResponse |

#### 打卡记录

| 方法 | 路径 | 请求 | 响应 |
|------|------|------|------|
| GET | `/clock/list` | 无 | ClockListResponse |
| POST | `/clock/add` | JSON Body: `{ date, studyTime, createTime }` | ClockResponse |

#### 学习统计

| 方法 | 路径 | 请求 | 响应 |
|------|------|------|------|
| GET | `/stat/week` | 无 | StatisticListResponse |
| GET | `/stat/month` | 无 | StatisticListResponse |

### 特殊说明

- **DELETE `/task/delete`**：`id` 参数通过 URL Query 传递，不在 Body 中
- **一键清空任务**：前端逐个调用 DELETE 接口实现，无独立后端接口
- **周统计**：返回 7 条连续日期，无学习记录的日期 studyTime 为 0
- **月统计**：返回 30 条连续日期，无学习记录的日期 studyTime 为 0

## 迭代进度

- [x] 迭代 1：番茄专注计时器
  - 倒计时（MM:SS 格式）
  - 圆形进度条（红色学习/绿色休息）
  - 开始/暂停/重置控制
  - 完成弹窗提醒
  - 自定义时长输入
  - 页面标题动态显示倒计时
  - Mock API + LocalStorage 双兜底
- [x] 迭代 2：学习任务清单
  - 任务新增/编辑/删除
  - 状态切换（未完成/已完成）
  - 响应式列表布局
  - 一键清空
  - Mock API + LocalStorage 双兜底
