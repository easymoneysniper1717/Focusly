import { watch, onScopeDispose } from 'vue'

// 静态前缀，迭代1 固定为应用名；容器 computed 可拼到末尾
export const BASE_TITLE = 'Focusly'

/**
 * 页面标题同步：把 document.title 绑定到响应式 source
 * @param {import('vue').Ref<string> | import('vue').ComputedRef<string>} source
 *   例：computed(() => `${mmss} · ${phaseLabel} · ${BASE_TITLE}`)
 * - source 为空时回退 BASE_TITLE
 * - onScopeDispose 恢复原 title（组件卸载/作用域销毁时）
 * - 无 document 时 noop（SSR 安全）
 */
export function usePageTitle(source) {
  if (typeof document === 'undefined') return // SSR 安全
  const initial = document.title
  const stop = watch(
    source,
    (v) => {
      document.title = v || BASE_TITLE
    },
    { immediate: true },
  )
  onScopeDispose(() => {
    stop()
    document.title = initial
  })
}
