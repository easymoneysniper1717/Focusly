# Focusly 迭代 1：番茄专注计时器模块 — 开发计划

## Context（背景）

Focusly 是一个刚用 Vite + Vue 3 脚手架搭建的全新项目，目前只有默认 demo（`HelloWorld.vue`），没有任何业务代码、API 层、工具层。本次迭代要交付第一个核心模块——番茄专注计时器：学习 25 分钟 / 休息 5 分钟倒计时、圆形进度环、开始/暂停/重置、结束弹窗、自定义正整数时长、页面标题动态显示。

数据方案采用 **Mock API + LocalStorage 双兜底**，且数据结构须规范化，为后续无缝替换为真实标准 API 铺路。技术栈限定 Vue 3 Composition API + `<script setup>` + 纯 CSS（圆环用 SVG，echarts 留作后续统计模块）。

## 已确认的约束决策

| 决策点 | 选择 |
|---|---|
| 倒计时结束阶段切换 | 弹窗确认后**手动**开始下一阶段，不自动续 |
| 持久化范围 | 仅持久化自定义时长设置（不存计时状态/历史） |
| 圆形进度条实现 | SVG + `stroke-dashoffset`（纯 CSS 思路，不用 echarts） |
| 运行环境 | Windows + PowerShell，命令用 `npm.cmd`（`npm` 被执行策略阻断） |

## 最终文件结构（`src/` 全树）

```
src/
  api/
    timerApi.js            # 异步 API 契约（接口层），迭代2换真实 API 只改这里
    mockTimerApi.js        # mock 实现：LocalStorage 后端 + 模拟延迟 + 可强制 throw
  services/
    timerService.js        # 编排器：mock API → 直读 LocalStorage → 默认值 三级回退
  composables/
    useCountdownTimer.js   # 倒计时状态机（时间戳驱动，漂移自校正）
    usePageTitle.js         # 监听倒计时 → 更新 document.title，卸载还原
    useSettings.js         # 挂载加载设置、变更保存设置（经 timerService）
  components/
    PomodoroTimer.vue      # 容器：装配 composable 与叶子组件
    CircularProgress.vue   # 纯 SVG 圆环（props: progress/color/size/stroke/label）
    DurationInput.vue      # 正整数校验输入（v-model + blur/Enter 提交）
    FinishModal.vue        # 倒计时归零模态（props: visible/phase，emits confirm/close）
    TimerControls.vue      # Start/Pause/Reset 三按钮（emits start/pause/reset）
  utils/
    constants.js           # 默认值、STORAGE_KEYS、时长上下限、PHASE/PHASE_LABEL、tick 间隔
    format.js              # pad2 / formatMMSS(sec)→"MM:SS" / secToMin / minToSec
    storage.js             # 安全 JSON get/set（try/catch + SSR 守卫 + 私密模式吞错）
    normalize.js           # normalizeSettings：钳制范围、补默认、剔除未知字段（前向兼容）
  App.vue                  # 仅渲染 <PomodoroTimer />（替换 HelloWorld）
  main.js                  # 不变
  style.css                # 裁剪 demo 样式、保留 token、新增 phase 色变量与布局
```

## 组件划分

| 组件 | 职责 | 关键 props / emits |
|---|---|---|
| **PomodoroTimer.vue** | 装配三个 composable + 渲染叶子；`watch(isFinished)` 弹模态；模态 confirm → `switchPhase()` | 无 |
| **CircularProgress.vue** | 双圆 SVG：底环 + 进度环，`stroke-dashoffset = circ*(1-progress)`，中心显示 label | `progress`(0..1)、`color`、`size`、`stroke`、`label` |
| **DurationInput.vue** | 受控 number 输入 + 正整数双重校验 + blur/Enter 提交 + 内联错误 | `modelValue`、`min`、`max`、`disabled`；emit `update:modelValue`、`invalid` |
| **FinishModal.vue** | 遮罩 + 卡片，文案随 phase；a11y（Esc/aria-modal） | `visible`、`phase`；emit `confirm`、`close` |
| **TimerControls.vue** | 主按钮随 `isRunning` 在 Start/Pause 间切换；Reset 恒可用 | `isRunning`、`disabled`；emit `start`、`pause`、`reset` |

> TimerControls 拆分而非内联：让容器模板干净、按钮启停逻辑局部可测，与其它叶子保持一致分层。可逆，若用户偏好可内联。

## 倒计时状态机 — `useCountdownTimer.js`

- **暴露**：`phase`、`remainingSec`（整秒显示）、`remainingMs`（内部精度）、`isRunning`、`isFinished`、`totalSec`、`progress`=((total−remaining)/total)、`isIdle`（= !running && !finished && remaining===total，**仅 idle 可改时长**）。
- **动作**：`start()`（若 finished 先 reset；置 `endTimestamp = now + remainingMs`；启 tick）、`pause()`（重算 remaining 锚定墙钟；停 tick）、`reset()`、`setDurations({workSec,breakSec})`（idle 时把当前阶段 remaining 重置为新总时长）、`switchPhase()`（切换并 reset，不自动 start）。
- **Tick 机制 — 时间戳驱动（关键）**：每次 tick 重算 `remainingMs = max(0, endTimestamp − Date.now())`，绝不递减计数器；`remainingSec = Math.ceil(rem/1000)`（t=0 显 25:00，~1s 后跳 24:59）；250ms 间隔让圆环平滑。加 `visibilitychange` 监听：回前台立即补一次 tick。
  - **理由**：后台标签把 `setInterval` 节流到 ~1Hz 甚至挂起，朴素递减会丢秒/漂移累积；墙钟重算自校正，与 tick 触发次数无关；归零判定基于 `remainingMs<=0` 与节流无关。
- **阶段切换流程**（遵循手动决策）：tick 检测 `rem<=0` → `isFinished=true` → 容器 `watch` 弹模态 → 用户确认 → `switchPhase()` → 用户再点 Start。

## API/Service 双回退 + 规范化数据 schema

**`PomodoroSettings` schema**（API 层一律用秒，UI 做分钟换算；预留扩展字段，迭代1不写入但定义）：
```js
{ workDurationSec: 1500, breakDurationSec: 300 /* 预留: schemaVersion, lastUpdatedAt, sessions */ }
```

**`api/timerApi.js`**：契约层，仅 `export { timerApi } from './mockTimerApi.js'`（迭代2改为 `./httpTimerApi.js`）。方法：`getSettings(): Promise<PomodoroSettings>`、`saveSettings(s): Promise<PomodoroSettings>`。

**`api/mockTimerApi.js`**：mock 实现，读 `focusly:timer:settings`；模拟 200–500ms 延迟；可由 `localStorage['focusly:mock:throw']='1'` 触发强制 throw 以验证回退。

**`services/timerService.js`**：编排器，三级回退链：
```
loadSettings: try mock API → catch 直读 LocalStorage → 仍空走默认值
saveSettings: try mock API → catch 直写 LocalStorage（静默 + console.warn）
```
> 迭代1 中 mock 本就用 LS，看似冗余，目的是为未来换 HTTP API 预演同一路径——届时回退链自然变为「HTTP API → LS 缓存 → 默认」，service 无需改。

**LocalStorage 命名空间**：`focusly:timer:settings`（设置）、`focusly:mock:throw`（mock 故障开关）。

## utils 工具

- `constants.js`：`DEFAULT_WORK_SEC=1500`、`DEFAULT_BREAK_SEC=300`、`DEFAULT_SETTINGS`、`STORAGE_KEYS`、`DURATION_LIMITS={min:1,max:180}`（分钟）、`PHASE`、`PHASE_LABEL={work:'专注',break:'休息'}`、`TICK_INTERVAL_MS=250`。
- `format.js`：`formatMMSS(1500)→"25:00"`、`secToMin`/`minToSec`。
- `storage.js`：`getItem/setItem/removeItem`，全 try/catch；`typeof localStorage==='undefined'` 返回 null；私密模式 `SecurityError` 吞错返回 null。
- `normalize.js`：`normalizeSettings(raw)`——强制 Number + Math.trunc + Number.isInteger + 钳制到 `[min*60, max*60]` + 补默认 + 剔除未知字段，永不抛。

## 页面标题 / 输入校验 / CSS 方案

- **标题**：独立 `usePageTitle(getTitle)`，`watch(getTitle)` 更新 `document.title`，`onBeforeUnmount` 复原原标题。容器传 `() => isIdle ? 'Focusly · 番茄专注' : \`${formatMMSS(remainingSec)} · ${PHASE_LABEL[phase]}\``。
- **DurationInput 校验**：`<input type="number" inputmode="numeric" :min :max step="1">` + 双重校验（正则 `/^\d+$/` 拒小数/负/空 + `Number.isInteger` 拒 NaN + `<=0` 拒 + 超范围**钳制**到边界）。仅 blur/Enter 提交（非逐键）。仅 `isIdle` 可编辑；运行/暂停/完成均 disabled。
- **CSS**：纯 CSS + SVG；复用 `style.css` 既有 token（`--bg --text --text-h --border --accent --shadow --sans --mono`）与 `prefers-color-scheme` dark 切换；新增阶段色 `--phase-work`/`--phase-break`（浅深两套保对比度）；`CircularProgress` 的 color 经 props 传入（与 phase 解耦）；圆环中心时间用 `var(--mono)` + `tabular-nums` 防抖动；`transition: stroke-dashoffset .25s linear`。裁剪 demo 样式（`.hero #next-steps #docs #spacer .ticks #center .counter`），放宽 `#app` 为居中弹性列。

## 分步实施（每步结尾设确认门，用户确认后才进下一步）

> 每步验证用 `npm.cmd run dev`（dev server 已后台常开，HMR 自动生效）。

| # | 步骤 | 新建/修改文件 | 验证 | 确认门 |
|---|---|---|---|---|
| **0** | 基建清理 | 改 `App.vue`（占位）、删 `HelloWorld.vue`、裁剪 `style.css`（保 token + 加 phase 变量 + `.pomodoro` 基础布局 + 放宽 `#app`） | 页面干净无 demo、控制台无报错、暗色 token 生效 | ✓ |
| **1** | utils 层 | 建 `constants/format/storage/normalize.js` | App.vue 临时 `console.log` 跑 `formatMMSS(1500)→25:00`、storage round-trip、`normalizeSettings({workDurationSec:0})` 钳到默认 | ✓ |
| **2** | API + Service 层 | 建 `api/timerApi.js`、`api/mockTimerApi.js`、`services/timerService.js` | `loadSettings()` 打印；设 `focusly:mock:throw=1` 刷新仍加载；`saveSettings({workDurationSec:1800})` 刷新见 30:00 | ✓ |
| **3** | 倒计时 composable | 建 `composables/useCountdownTimer.js` | 临时三按钮调 start/pause/reset，打印 remaining/progress；暂停恢复无跳变；切后台 30s 回前台显示真实经过 | ✓ |
| **4** | 标题 composable | 建 `composables/usePageTitle.js` | 标题随 remainingSec 变；v-if 卸载后复原 | ✓ |
| **5** | 叶子组件 | 建 `CircularProgress/DurationInput/FinishModal/TimerControls.vue` | 硬编码 props 分别挂载验证：环渲染、校验错误、模态显示、按钮切换 | ✓ |
| **6** | 设置 composable + 容器 | 建 `composables/useSettings.js`、`components/PomodoroTimer.vue` | 完整 UI：加载设置、start/pause/reset、归零弹模态、确认后 switchPhase（红↔绿、25:00↔05:00）、改时长保存刷新保留 | ✓ |
| **7** | App 终装 + 样式抛光 | 改 `App.vue` 渲染 `<PomodoroTimer/>`；定稿 `style.css` 布局/暗色/响应式/过渡 | 全功能；暗色对比正常；窄屏自适应 | ✓ |
| **8** | 端到端验证 | 无新文件 | 走下方验证清单 | ✓ 签收 |

## 端到端验证清单（http://localhost:5173）

1. 初载：满环红、25:00、标题 `Focusly · 番茄专注`、输入 25/5、Start 可用。
2. Start：环缩减、MM:SS 递减、标题 `24:59 · 专注`、红色 stroke。
3. Pause：冻结；恢复无跳变（时间戳锚定）。
4. Reset：回 25:00、满环、idle、输入可编辑。
5. 漂移：改 1 分钟 → 切别标签 30s → 回来显示真实经过秒数（非冻结值）。
6. 归零：到 00:00 弹 `专注完成！开始休息`、环空、标题变 idle。
7. 阶段切换：模态确认 → break 满环绿 05:00 `05:00 · 休息`；Start 绿环缩减；归零弹 `休息结束！开始专注` → 确认回 work 红。
8. 校验：`1.5`/`0`/`-3`/`abc` 拒；`999` 钳到 180；仅 1–180 正整数。
9. 可编辑时机：运行/暂停/完成 disabled；仅 idle 可改；提交后 remaining 重置为新总时长。
10. 持久化：改 work=30 break=10 → F5 → 输入显 30/10、环 30:00。
11. mock 回退：设 `focusly:mock:throw=1` → 刷新仍加载；清除后正常。
12. LS 不可用：私密窗口不崩、走默认值。
13. 暗色：切 OS 主题 → token 切换、红绿仍可辨。
14. a11y：按钮可聚焦、模态 Enter/Esc、输入有 label。
15. HMR：改任一组件热替换不整页刷新。

## 边界与风险

- **后台标签节流**：墙钟重算 + `visibilitychange` 补 tick 缓解；标签完全挂起时归零事件回前台才触发（可接受，文档注明）。
- **标题还原**：`onBeforeUnmount` 复原；未来引入 `<keep-alive>` 需补 `onActivated/onDeactivated`（迭代1不涉及）。
- **运行中改时长**：disabled 规避歧义；改前需 Reset。
- **LocalStorage 不可用**：storage 吞错返回 null，service 走默认，saveSettings 静默 warn，功能不中断。
- **mock 延迟**：200–500ms 假延迟 → `useSettings` 暴露 `isLoadingSettings`，挂载显示占位避免先闪 25:00 再跳 30:00。
- **竞态**：动作加状态守卫（pause 仅 running、start 仅非 running）；start 先 `clearInterval(prev)` 避免双 tick；`onScopeDispose` 清 interval 与监听。
- **系统时钟跳变**：tick 内 `remainingMs = clamp(remainingMs, 0, totalMs)` 兜底。

## 关键文件

- [src/composables/useCountdownTimer.js](file:///d:/李世有/Focusly/src/composables/useCountdownTimer.js)（状态机核心）
- [src/services/timerService.js](file:///d:/李世有/Focusly/src/services/timerService.js)（双回退编排）
- [src/components/PomodoroTimer.vue](file:///d:/李世有/Focusly/src/components/PomodoroTimer.vue)（容器装配）
- [src/components/CircularProgress.vue](file:///d:/李世有/Focusly/src/components/CircularProgress.vue)（SVG 圆环）
- [src/api/mockTimerApi.js](file:///d:/李世有/Focusly/src/api/mockTimerApi.js)（mock + schema）
- [src/utils/normalize.js](file:///d:/李世有/Focusly/src/utils/normalize.js)（规范化）
- [src/style.css](file:///d:/李世有/Focusly/src/style.css)（token + phase 变量）
