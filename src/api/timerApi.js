// API 契约层：定义 PomodoroSettings 的异步读写接口
// 迭代1 使用 mock 实现；迭代2 换真实 HTTP API 时，只需把下面 re-export 指向 httpTimerApi
export { timerApi } from './mockTimerApi.js'
