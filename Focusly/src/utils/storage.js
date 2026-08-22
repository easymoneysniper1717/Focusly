// 迭代1 工具函数：安全的 LocalStorage 访问
// - SSR / 不可用守卫（typeof localStorage === 'undefined'）
// - 私密模式 / 禁用 时 SecurityError 静默吞错，返回 null / false
// - 任何失败都不抛错、不崩

function available() {
  try {
    return typeof localStorage !== 'undefined'
  } catch {
    return false
  }
}

// 原始字符串读写
export function getItem(key) {
  if (!available()) return null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function setItem(key, value) {
  if (!available()) return false
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function removeItem(key) {
  if (!available()) return
  try {
    localStorage.removeItem(key)
  } catch {
    // 忽略
  }
}

// JSON 读写：自动序列化/反序列化，损坏的 JSON 当作没有（返回 null）
export function getJson(key) {
  const raw = getItem(key)
  if (raw == null) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function setJson(key, value) {
  let str
  try {
    str = JSON.stringify(value)
  } catch {
    return false
  }
  return setItem(key, str)
}
