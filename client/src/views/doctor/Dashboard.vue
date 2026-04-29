<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { appointmentApi, type Appointment } from '@/api/appointments'
import { doctorApi, type Doctor } from '@/api/doctors'
import { fmtTime } from '@/utils/time'

const router = useRouter()
const doctor = ref<Doctor | null>(null)
const appointments = ref<Appointment[]>([])

onMounted(async () => {
  try {
    doctor.value = await doctorApi.me()
    const res = await appointmentApi.my()
    appointments.value = (res as any).items ?? (res as any) ?? []
    process()
  } catch {}
})

const todayAppts = ref<Appointment[]>([])
const upcomingAppts = ref<Appointment[]>([])

function process() {
  const today = new Date().toISOString().split('T')[0]
  todayAppts.value = appointments.value.filter(a => a.appointmentDate === today && (a.status === 'confirmed' || a.status === 'pending'))
  upcomingAppts.value = appointments.value.filter(a => a.appointmentDate > today && a.status === 'confirmed')
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-1">医生工作台</h1>
    <p class="text-gray-500 mb-6">{{ doctor?.user.name }}，欢迎回来</p>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div class="text-3xl mb-2">📅</div>
        <div class="text-2xl font-bold text-gray-800">{{ todayAppts.length }}</div>
        <div class="text-sm text-gray-500">今日预约</div>
      </div>
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div class="text-3xl mb-2">⏳</div>
        <div class="text-2xl font-bold text-yellow-600">{{ appointments.filter(a => a.status === 'pending').length }}</div>
        <div class="text-sm text-gray-500">待确认</div>
      </div>
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div class="text-3xl mb-2">✅</div>
        <div class="text-2xl font-bold text-green-600">{{ appointments.filter(a => a.status === 'completed').length }}</div>
        <div class="text-sm text-gray-500">已完成</div>
      </div>
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div class="text-3xl mb-2">👥</div>
        <div class="text-2xl font-bold text-[#1677ff]">{{ appointments.length }}</div>
        <div class="text-sm text-gray-500">总接诊</div>
      </div>
    </div>

    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold">今日预约</h2>
      <button class="text-sm text-[#1677ff] hover:underline" @click="router.push('/doctor/appointments')">查看全部</button>
    </div>
    <div v-if="todayAppts.length === 0" class="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100">
      <div class="text-4xl mb-3">🎉</div>
      <p>今日暂无预约</p>
    </div>
    <div v-else class="space-y-3">
      <div v-for="apt in todayAppts" :key="apt.id" class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
          <div class="font-medium text-gray-800">{{ apt.patient?.user.name || '患者' }}</div>
          <div class="text-sm text-gray-500">{{ apt.appointmentDate }} {{ fmtTime(apt.startTime) }}</div>
          <p v-if="apt.chiefComplaint" class="text-sm text-gray-400 mt-1">{{ apt.chiefComplaint }}</p>
        </div>
        <div class="flex gap-2">
          <button class="text-sm bg-[#1677ff] text-white px-4 py-1.5 rounded-lg" @click="router.push(`/doctor/consultation/${apt.id}`)">接诊</button>
        </div>
      </div>
    </div>
  </div>
</template>
