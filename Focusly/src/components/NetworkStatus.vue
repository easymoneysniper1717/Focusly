?<script setup>
// Network status indicator: listens to online/offline events
import { ref, onMounted, onUnmounted } from 'vue'

// UI text (Unicode escapes to avoid encoding issues)
const t = {
  // \uD83D\uDFE2 = green circle, \u5728\u7EBF = online
  online: '\uD83D\uDFE2 \u5728\u7EBF',
  // \uD83D\uDD34 = red circle, \u79BB\u7EBF\u6A21\u5F0F\uFF08\u6570\u636E\u5DF2\u672C\u5730\u4FDD\u5B58\uFF09 = offline mode (data saved locally)
  offline: '\uD83D\uDD34 \u79BB\u7EBF\u6A21\u5F0F\uFF08\u6570\u636E\u5DF2\u672C\u5730\u4FDD\u5B58\uFF09'
}

const isOnline = ref(navigator.onLine)

function updateOnlineStatus() {
  isOnline.value = navigator.onLine
}

onMounted(() => {
  window.addEventListener('online', updateOnlineStatus)
  window.addEventListener('offline', updateOnlineStatus)
  // Re-check on mount to ensure correct initial state
  updateOnlineStatus()
})

onUnmounted(() => {
  window.removeEventListener('online', updateOnlineStatus)
  window.removeEventListener('offline', updateOnlineStatus)
})
</script>

<template>
  <div class="network-status" :class="{ 'is-offline': !isOnline }">
    {{ isOnline ? t.online : t.offline }}
  </div>
</template>

<style scoped>
.network-status {
  width: 100%;
  max-width: 560px;
  padding: 8px 16px;
  text-align: center;
  font-size: 14px;
  border-radius: 8px;
  background: var(--bg-elevated);
  color: var(--text);
  border: 1px solid var(--border);
  transition: background 0.3s ease, border-color 0.3s ease, color 0.3s ease;
}

.network-status.is-offline {
  background: rgba(229, 72, 77, 0.1);
  border-color: rgba(229, 72, 77, 0.3);
  color: var(--phase-work);
}
</style>
