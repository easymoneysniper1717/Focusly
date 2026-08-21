# Focusly — 番茄专注计时器

Focusly 是一款基于 Vue 3 + Vite 的番茄钟专注学习应用，支持学习/休息倒计时、任务管理、打卡记录和学习数据统计。

## 技术栈

- **Vue 3** (Composition API + `<script setup>`)
- **Vite** 构建工具
- **Axios** HTTP 请求
- **ECharts** 数据可视化
- **LocalStorage** 本地存储（Mock API 双兜底）
- **纯 CSS** 样式（CSS Variables 主题切换）

## 项目结构

```
src/
├── api/                    # API 契约层
│   ├── timerApi.js         # 计时器 API 导出
│   └── mockTimerApi.js     # Mock 实现（LocalStorage 后端）
├── services/               # 服务编排层
│   └── timerService.js     # 三级回退链（Mock → LS → 默认）
├── composables/            # 组合式函数
│   ├── useCountdownTimer.js # 倒计时状态机
│   ├── useSettings.js      # 设置持久化
│   └── usePageTitle.js     # 动态页面标题
├── components/             # 组件
│   ├── PomodoroTimer.vue   # 容器组件
│   ├── CircularProgress.vue # SVG 圆形进度条
│   ├── DurationInput.vue   # 时长输入
│   ├── FinishModal.vue     # 完成弹窗
│   └── TimerControls.vue   # 控制按钮
├── utils/                  # 工具模块
│   ├── constants.js        # 常量定义
│   ├── format.js           # 格式化工具
│   ├── storage.js          # 存储工具
│   └── normalize.js        # 数据规范化
├── App.vue
├── main.js
└── style.css
```

---

## API 接口规范

### 统一响应格式

所有接口统一使用以下响应结构：

```json
{
  "code": 200,
  "msg": "操作成功",
  "data": {}
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| code | integer | 是 | 状态码，200 表示成功 |
| msg | string | 是 | 提示信息 |
| data | any | 是 | 具体业务数据，删除接口为 null |

### 响应模型

| 响应模型 | data 类型 | 说明 |
|----------|-----------|------|
| TimerConfigResponse | TimerConfig | 计时器配置响应 |
| TaskResponse | Task | 单个任务响应 |
| TaskListResponse | Task[] | 任务列表响应 |
| ClockResponse | ClockRecord | 单个打卡记录响应 |
| ClockListResponse | ClockRecord[] | 打卡记录列表响应 |
| StatisticListResponse | StatisticItem[] | 统计列表响应 |
| EmptyResponse | null | 删除操作等无数据响应 |

### 数据模型

#### TimerConfig — 计时器配置

| 字段 | 类型 | 必填 | 默认值 | 范围 | 说明 |
|------|------|------|--------|------|------|
| studyDuration | integer | 是 | 25 | 1~180 | 学习时长（分钟） |
| restDuration | integer | 是 | 5 | 1~60 | 休息时长（分钟） |

#### Task — 学习任务

| 字段 | 类型 | 必填 | 限制 | 说明 |
|------|------|------|------|------|
| id | string | 是 | 唯一值（时间戳） | 任务 ID |
| content | string | 是 | 最大 60 字符 | 任务内容 |
| description | string | 否 | 最大 160 字符 | 任务描述 |
| status | string | 是 | 枚举 "0"(未完成) / "1"(已完成) | 任务状态 |
| createTime | string | 是 | date-time 格式 | 创建时间 |

#### ClockRecord — 打卡记录

| 字段 | 类型 | 必填 | 限制 | 说明 |
|------|------|------|------|------|
| date | string | 是 | YYYY-MM-DD 格式 | 日期 |
| studyTime | integer | 是 | 最小值 0 | 学习时长（分钟） |
| createTime | string | 是 | date-time 格式 | 创建时间 |

#### StatisticItem — 统计项

| 字段 | 类型 | 必填 | 限制 | 说明 |
|------|------|------|------|------|
| date | string | 是 | YYYY-MM-DD 格式 | 日期 |
| studyTime | integer | 是 | 最小值 0 | 学习时长（分钟） |

### 接口清单

#### 计时器配置

| 方法 | 路径 | 请求位置 | 请求模型 | 响应模型 | 说明 |
|------|------|----------|----------|----------|------|
| GET | /timer/config | 无 | 无 | TimerConfigResponse | 获取计时器配置 |
| PUT | /timer/config | JSON Body | TimerConfig | TimerConfigResponse | 更新计时器配置 |

#### 任务管理

| 方法 | 路径 | 请求位置 | 请求模型 | 响应模型 | 说明 |
|------|------|----------|----------|----------|------|
| GET | /task/list | 无 | 无 | TaskListResponse | 获取任务列表 |
| POST | /task/add | JSON Body | Task | TaskResponse | 新增任务 |
| PUT | /task/update | JSON Body | Task | TaskResponse | 更新任务 |
| DELETE | /task/delete | Query 参数(id: string) | 无 | EmptyResponse | 删除任务 |

#### 打卡记录

| 方法 | 路径 | 请求位置 | 请求模型 | 响应模型 | 说明 |
|------|------|----------|----------|----------|------|
| GET | /clock/list | 无 | 无 | ClockListResponse | 获取打卡记录列表 |
| POST | /clock/add | JSON Body | ClockRecord | ClockResponse | 新增打卡记录 |

#### 学习统计

| 方法 | 路径 | 请求位置 | 请求模型 | 响应模型 | 说明 |
|------|------|----------|----------|----------|------|
| GET | /stat/week | 无 | 无 | StatisticListResponse | 获取周统计（7天） |
| GET | /stat/month | 无 | 无 | StatisticListResponse | 获取月统计（30天） |

### 特殊说明

1. **删除接口**：`DELETE /task/delete` 的 `id` 参数通过 Query 参数传递，不在 Body 中
2. **一键清空任务**：前端逐个调用 `DELETE /task/delete` 接口，没有单独的后端批量删除接口
3. **周统计**：返回 7 条连续日期，无学习记录的日期 `studyTime` 为 0
4. **月统计**：返回 30 条连续日期，无学习记录的日期 `studyTime` 为 0
