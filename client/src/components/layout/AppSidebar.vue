<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/pinia/auth.store'
import { useNotificationStore } from '@/pinia/notification.store'
import { onMounted, nextTick } from 'vue'
import { NMenu, NButton, NAvatar, NPopover } from 'naive-ui'
import type { MenuOption } from 'naive-ui'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const notif = useNotificationStore()
const showAccounts = ref(false)

function handleShowChange(show: boolean) {
  if (show) nextTick(() => (document.activeElement as HTMLElement)?.blur?.())
}

onMounted(() => notif.fetchUnreadCount())

const menuOptions = computed<MenuOption[]>(() => {
  const role = auth.role
  if (role === 'patient') {
    return [
      { label: '我的首页', key: '/patient', icon: () => '🏠' },
      { label: '预约挂号', key: '/patient/book', icon: () => '📅' },
      { label: '我的预约', key: '/patient/appointments', icon: () => '📋' },
      { label: '我的病历', key: '/patient/records', icon: () => '📄' },
      { label: '我的处方', key: '/patient/prescriptions', icon: () => '💊' },
      { label: '个人资料', key: '/patient/profile', icon: () => '👤' },
    ]
  }
  if (role === 'doctor') {
    return [
      { label: '工作台', key: '/doctor', icon: () => '🏠' },
      { label: '排班管理', key: '/doctor/schedules', icon: () => '📅' },
      { label: '患者预约', key: '/doctor/appointments', icon: () => '📋' },
      { label: '病历管理', key: '/doctor/records', icon: () => '📄' },
      { label: '处方管理', key: '/doctor/prescriptions', icon: () => '💊' },
      { label: '个人资料', key: '/doctor/profile', icon: () => '👤' },
    ]
  }
  if (role === 'admin') {
    return [
      { label: '控制台', key: '/admin', icon: () => '🏠' },
      { label: '用户管理', key: '/admin/users', icon: () => '👥' },
      { label: '科室管理', key: '/admin/departments', icon: () => '🏥' },
      { label: '预约管理', key: '/admin/appointments', icon: () => '📋' },
      { label: '通知管理', key: '/admin/notifications', icon: () => '🔔' },
    ]
  }
  return []
})

function handleUpdate(key: string) {
  router.push(key)
}

const activeKey = computed(() => route.path)

function switchTo(acct: { token: string; user: { id: number; name: string; email: string; role: string } }) {
  auth.switchAccount(acct)
  showAccounts.value = false
  const home: Record<string, string> = { patient: '/patient', doctor: '/doctor', admin: '/admin' }
  router.push(home[acct.user.role] || '/')
}
</script>

<template>
  <div class="sidebar flex flex-col h-full bg-white border-r border-gray-200">
    <div class="p-4 border-b border-gray-100">
      <div class="flex items-center gap-2" @click="router.push('/')" style="cursor:pointer">
        <div class="w-8 h-8 rounded-lg bg-[#1677ff] flex items-center justify-center text-white font-bold text-sm">M</div>
        <span class="font-semibold text-base text-gray-800">MedConsult</span>
      </div>
    </div>
    <NMenu :value="activeKey" :options="menuOptions" @update:value="handleUpdate" class="flex-1" />
    <div class="p-3 border-t border-gray-100">
      <NPopover v-model:show="showAccounts" placement="right-start" trigger="click" width="200" @update:show="handleShowChange">
        <template #trigger>
          <div class="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors">
            <NAvatar round :size="32" :src="auth.user?.avatarUrl" />
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium truncate">{{ auth.user?.name }}</div>
              <div class="text-xs text-gray-400">{{ auth.role === 'patient' ? '患者' : auth.role === 'doctor' ? '医生' : '管理员' }}</div>
            </div>
            <span class="text-xs text-gray-300">▼</span>
          </div>
        </template>
        <div class="space-y-1">
          <div class="text-xs font-medium text-gray-400 px-2 mb-1">已登录账号</div>
          <div v-for="acct in auth.accounts" :key="acct.user.id"
            :class="`flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer text-sm ${acct.token === auth.token ? 'bg-[#1677ff]/10 text-[#1677ff]' : 'hover:bg-gray-100'}`"
            @click="switchTo(acct)">
            <NAvatar round :size="24" />
            <div class="flex-1 min-w-0">
              <div class="truncate">{{ acct.user.name }}</div>
              <div class="text-xs text-gray-400">{{ acct.user.role === 'patient' ? '患者' : acct.user.role === 'doctor' ? '医生' : '管理员' }}</div>
            </div>
            <span v-if="acct.token === auth.token" class="text-xs text-[#1677ff]">✓</span>
          </div>
          <div v-if="auth.accounts.length === 0" class="text-xs text-gray-400 px-2">暂无其他账号</div>
          <div class="border-t border-gray-100 my-1" />
          <div class="flex justify-between px-2">
            <button class="text-xs text-[#1677ff] hover:underline" @click="showAccounts = false; router.push('/login')">+ 添加账号</button>
            <button class="text-xs text-red-500 hover:underline" @click="auth.logout(); showAccounts = false; router.push('/login')">退出</button>
          </div>
        </div>
      </NPopover>
    </div>
  </div>
</template>

<style scoped>
.sidebar { width: 220px; }
:deep(.n-menu) { padding: 8px; }
:deep(.n-menu-item) { border-radius: 8px; }
:deep(.n-menu-item--active) { background: #e8f4ff; }
:deep(.n-menu-item--active .n-menu-item-content__icon) { color: #1677ff; }
</style>
