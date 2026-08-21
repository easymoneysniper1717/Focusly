// API 契约层：定义任务管理的异步接口
// 迭代2 使用 mock 实现；后续换真实 HTTP API 时，只需把 re-export 指向 httpTaskApi
export { taskApi } from './mockTaskApi.js'
