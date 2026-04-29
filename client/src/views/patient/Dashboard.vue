<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { appointmentApi, type Appointment } from '@/api/appointments'
import { patientApi, type Patient } from '@/api/patients'
import { fmtTime } from '@/utils/time'

const router = useRouter()
const appointments = ref<Appointment[]>([])
const patient = ref<Patient | null>(null)

onMounted(async () => {
  try {
    const res = await appointmentApi.my()
    appointments.value = (res as any).items ?? (res as any) ?? []
  } catch {}
  try { patient.value = await patientApi.me() } catch {}
  processAppts()
})

const upcoming = ref<Appointment[]>([])
const pending = ref<Appointment[]>([])
function processAppts() {
  upcoming.value = appointments.value.filter(a => a.status === 'confirmed' || a.status === 'pending')
  pending.value = appointments.value.filter(a => a.status === 'pending')
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-1">我的首页</h1>
    <p class="text-gray-500 mb-6">欢迎回来，{{ patient?.user.name || '用户' }}</p>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div class="text-3xl mb-2">📅</div>
        <div class="text-2xl font-bold text-gray-800">{{ appointments.length }}</div>
        <div class="text-sm text-gray-500">全部预约</div>
      </div>
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div class="text-3xl mb-2">⏳</div>
        <div class="text-2xl font-bold text-yellow-600">{{ pending.length }}</div>
        <div class="text-sm text-gray-500">待确认</div>
      </div>
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div class="text-3xl mb-2">✅</div>
        <div class="text-2xl font-bold text-green-600">{{ upcoming.length }}</div>
        <div class="text-sm text-gray-500">待问诊</div>
      </div>
    </div>

    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold">最近预约</h2>
      <button class="bg-[#1677ff] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#4096ff] transition-colors" @click="router.push('/patient/book')">预约挂号</button>
    </div>
    <div v-if="appointments.length === 0" class="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100">
      <div class="text-4xl mb-3">📋</div>
      <p>暂无预约记录</p>
      <button class="mt-4 text-[#1677ff] text-sm hover:underline" @click="router.push('/patient/book')">去预约</button>
    </div>
    <div v-else class="space-y-3">
      <div v-for="apt in appointments.slice(0, 5)" :key="apt.id"
        class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
          <div class="font-medium text-gray-800">{{ apt.doctor?.user.name || '医生' }} · {{ apt.department?.name || '科室' }}</div>
          <div class="text-sm text-gray-500 mt-1">{{ apt.appointmentDate }} {{ fmtTime(apt.startTime) }}</div>
        </div>
        <span :class="`text-xs px-3 py-1 rounded-full ${
          apt.status === 'confirmed' ? 'bg-green-50 text-green-600' :
          apt.status === 'pending' ? 'bg-yellow-50 text-yellow-600' :
          apt.status === 'completed' ? 'bg-blue-50 text-blue-600' :
          'bg-red-50 text-red-600'}`">
          {{ apt.status === 'confirmed' ? '已确认' : apt.status === 'pending' ? '待确认' : apt.status === 'completed' ? '已完成' : '已取消' }}
        </span>
      </div>
    </div>
  </div>
</template>
