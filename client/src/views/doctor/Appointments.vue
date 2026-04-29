<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { appointmentApi, type Appointment } from '@/api/appointments'
import { fmtTime } from '@/utils/time'
import { useMessage } from 'naive-ui'

const router = useRouter()
const message = useMessage()
const appointments = ref<Appointment[]>([])
const tab = ref('all')

onMounted(async () => {
  try {
    const res = await appointmentApi.my()
    appointments.value = (res as any).items ?? (res as any) ?? []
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

async function confirmAppt(id: number) {
  try {
    await appointmentApi.update(id, { status: 'confirmed' })
    message.success('已确认')
    const res = await appointmentApi.my()
    appointments.value = (res as any).items ?? (res as any) ?? []
  } catch (e: any) { message.error(e.message) }
}

function startConsultation(apt: Appointment) {
  router.push(`/doctor/consultation/${apt.id}`)
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">患者预约</h1>

    <div class="flex gap-2 mb-6">
      <button v-for="t in [{k:'all',l:'全部'},{k:'pending',l:'待确认'},{k:'confirmed',l:'已确认'},{k:'completed',l:'已完成'},{k:'cancelled',l:'已取消'}]" :key="t.k"
        :class="`px-4 py-1.5 rounded-lg text-sm transition-colors ${tab === t.k ? 'bg-[#1677ff] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1677ff]'}`"
        @click="tab = t.k; filter()">{{ t.l }}</button>
    </div>

    <div v-if="appointments.length === 0" class="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100">
      <div class="text-4xl mb-3">📋</div>
      <p>暂无预约记录</p>
    </div>
    <div v-else class="space-y-4">
      <div v-for="apt in filtered" :key="apt.id" class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div class="flex items-start justify-between mb-3">
          <div>
            <div class="font-semibold text-gray-800">{{ apt.patient?.user.name || '患者' }}</div>
            <div class="text-sm text-gray-500">{{ apt.department?.name || '--' }}</div>
          </div>
          <span :class="`text-xs px-3 py-1 rounded-full ${statusColor[apt.status] || ''}`">{{ statusMap[apt.status] || apt.status }}</span>
        </div>
        <div class="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <span>📅 {{ apt.appointmentDate }}</span>
          <span>⏰ {{ fmtTime(apt.startTime) }}</span>
        </div>
        <p v-if="apt.chiefComplaint" class="text-sm text-gray-500 bg-gray-50 rounded-lg p-3 mb-3">{{ apt.chiefComplaint }}</p>
        <div class="flex gap-2">
          <button v-if="apt.status === 'pending'" class="text-sm bg-[#1677ff] text-white px-4 py-1.5 rounded-lg hover:bg-[#4096ff]" @click="confirmAppt(apt.id)">确认</button>
          <button v-if="apt.status === 'confirmed'" class="text-sm bg-green-500 text-white px-4 py-1.5 rounded-lg hover:bg-green-600" @click="startConsultation(apt)">开始问诊</button>
        </div>
      </div>
    </div>
  </div>
</template>
