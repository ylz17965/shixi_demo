import { defineStore } from 'pinia'
import { ref } from 'vue'
import { notificationApi } from '@/api/notifications'

export const useNotificationStore = defineStore('notification', () => {
  const unreadCount = ref(0)

  async function fetchUnreadCount() {
    try {
      const res = await notificationApi.unreadCount()
      unreadCount.value = res.count
    } catch { }
  }

  async function refresh() {
    await fetchUnreadCount()
  }

  return { unreadCount, fetchUnreadCount, refresh }
})
