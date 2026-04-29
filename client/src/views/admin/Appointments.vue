<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { appointmentApi, type Appointment } from '@/api/appointments'
import { fmtTime } from '@/utils/time'
import { NModal, NButton } from 'naive-ui'

const appointments = ref<Appointment[]>([])
const tab = ref('all')

onMounted(async () => {
  try {
    const res = await appointmentApi.list({ limit: 100 })
    appointments.value = res.items
  } catch {}
  filter()
})

const filtered = ref<Appointment[]>([])
function filter() {
  filtered.value = tab.value === 'all' ? appointments.value : appointments.value.filter(a => a.status === tab.value)
}

const statusMap: Record<string, string> = {
  pending: '待确认', confirmed: '已确认', completed: '已完成', cancelled: '已取消',
}
const statusColor: Record<string, string> = {
  pending: 'bg-yellow-50 text-yellow-600', confirmed: 'bg-green-50 text-green-600',
  completed: 'bg-blue-50 text-blue-600', cancelled: 'bg-red-50 text-red-600',
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">预约管理</h1>

    <div class="flex gap-2 mb-6">
      <button v-for="t in [{k:'all',l:'全部'},{k:'pending',l:'待确认'},{k:'confirmed',l:'已确认'},{k:'completed',l:'已完成'},{k:'cancelled',l:'已取消'}]" :key="t.k"
        :class="`px-4 py-1.5 rounded-lg text-sm transition-colors ${tab === t.k ? 'bg-[#1677ff] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1677ff]'}`"
        @click="tab = t.k; filter()">{{ t.l }}</button>
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-gray-50 text-gray-500">
            <th class="text-left px-4 py-3">ID</th>
            <th class="text-left px-4 py-3">患者</th>
            <th class="text-left px-4 py-3">医生</th>
            <th class="text-left px-4 py-3">科室</th>
            <th class="text-left px-4 py-3">日期</th>
            <th class="text-left px-4 py-3">时间</th>
            <th class="text-left px-4 py-3">状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="apt in filtered" :key="apt.id" class="border-t border-gray-50 hover:bg-gray-50">
            <td class="px-4 py-3 text-gray-400">{{ apt.id }}</td>
            <td class="px-4 py-3 font-medium">{{ apt.patient?.user.name || '--' }}</td>
            <td class="px-4 py-3">{{ apt.doctor?.user.name || '--' }}</td>
            <td class="px-4 py-3 text-gray-600">{{ apt.department?.name || '--' }}</td>
            <td class="px-4 py-3 text-gray-600">{{ apt.appointmentDate }}</td>
            <td class="px-4 py-3 text-gray-600">{{ fmtTime(apt.startTime) }}</td>
            <td class="px-4 py-3">
              <span :class="`text-xs px-2 py-0.5 rounded-full ${statusColor[apt.status] || ''}`">{{ statusMap[apt.status] || apt.status }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
