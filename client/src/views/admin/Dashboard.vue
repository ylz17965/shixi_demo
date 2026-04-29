<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { appointmentApi, type Appointment } from '@/api/appointments'
import { fmtTime } from '@/utils/time'
import { userApi, type User } from '@/api/users'
import { departmentApi, type Department } from '@/api/departments'

const appointments = ref<Appointment[]>([])
const users = ref<User[]>([])
const departments = ref<Department[]>([])

onMounted(async () => {
  try {
    const res = await appointmentApi.list({ limit: 100 })
    appointments.value = res.items
  } catch {}
  try {
    const res = await userApi.list({ limit: 100 })
    users.value = res.items
  } catch {}
  try { departments.value = await departmentApi.list() } catch {}
})

const stats = computed(() => [
  { label: '总预约', value: appointments.value.length, icon: '📋', color: 'text-blue-600' },
  { label: '总用户', value: users.value.length, icon: '👥', color: 'text-green-600' },
  { label: '总科室', value: departments.value.length, icon: '🏥', color: 'text-purple-600' },
  { label: '已完成', value: appointments.value.filter(a => a.status === 'completed').length, icon: '✅', color: 'text-emerald-600' },
])

function aptBadgeCls(status: string) {
  if (status === 'completed') return 'bg-green-50 text-green-600'
  if (status === 'confirmed') return 'bg-blue-50 text-blue-600'
  if (status === 'pending') return 'bg-yellow-50 text-yellow-600'
  return 'bg-red-50 text-red-600'
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">管理控制台</h1>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <div v-for="s in stats" :key="s.label" class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div class="text-3xl mb-2">{{ s.icon }}</div>
        <div :class="`text-2xl font-bold ${s.color}`">{{ s.value }}</div>
        <div class="text-sm text-gray-500">{{ s.label }}</div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 class="text-lg font-semibold mb-4">最近预约</h2>
        <div v-if="appointments.length === 0" class="text-gray-400 text-sm">暂无数据</div>
        <div v-for="apt in appointments.slice(0, 5)" :key="apt.id" class="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
          <div>
            <div class="text-sm font-medium">{{ apt.patient?.user.name || '患者' }} → {{ apt.doctor?.user.name || '医生' }}</div>
            <div class="text-xs text-gray-400">{{ apt.appointmentDate }} {{ fmtTime(apt.startTime) }}</div>
          </div>
          <span :class="`text-xs px-2 py-0.5 rounded-full ${aptBadgeCls(apt.status)}`">
            {{ apt.status }}
          </span>
        </div>
      </div>
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 class="text-lg font-semibold mb-4">用户分布</h2>
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-sm">患者</span>
            <span class="text-sm font-semibold">{{ users.filter(u => u.role === 'patient').length }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-sm">医生</span>
            <span class="text-sm font-semibold">{{ users.filter(u => u.role === 'doctor').length }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-sm">管理员</span>
            <span class="text-sm font-semibold">{{ users.filter(u => u.role === 'admin').length }}</span>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-gray-100">
            <span class="text-sm font-medium">总计</span>
            <span class="text-sm font-bold text-[#1677ff]">{{ users.length }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
