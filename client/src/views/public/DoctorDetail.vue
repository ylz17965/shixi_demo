<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { doctorApi, type Doctor } from '@/api/doctors'
import { scheduleApi, type Schedule, type TimeSlot } from '@/api/schedules'
import { reviewApi, type Review } from '@/api/reviews'
import { fmtTime } from '@/utils/time'
import { useAuthStore } from '@/pinia/auth.store'
import { useMessage } from 'naive-ui'
import PublicLayout from '@/components/layout/PublicLayout.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const message = useMessage()
const doctor = ref<Doctor | null>(null)
const schedules = ref<Schedule[]>([])
const reviews = ref<Review[]>([])
const rating = ref({ average: 0, total: 0 })
const loading = ref(true)

onMounted(async () => {
  try {
    const id = Number(route.params.id)
    doctor.value = await doctorApi.byId(id)
    const dates = getWeekDates()
    schedules.value = await scheduleApi.byDoctor(id, { startDate: dates[0], endDate: dates[dates.length - 1] })
    const revRes = await reviewApi.byDoctor(id)
    reviews.value = revRes.items
    rating.value = await reviewApi.rating(id)
  } catch {} finally { loading.value = false }
})

function getWeekDates() {
  const dates: string[] = []
  const today = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(today); d.setDate(d.getDate() + i)
    dates.push(d.toISOString().split('T')[0])
  }
  return dates
}

function getSchedule(date: string) {
  return schedules.value.find(s => s.date.startsWith(date))
}

const weekDays = computed(() => {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const result: { date: string; label: string; schedule?: Schedule }[] = []
  const today = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(today); d.setDate(d.getDate() + i)
    const dateStr = d.toISOString().split('T')[0]
    result.push({ date: dateStr, label: `${i === 0 ? '今天' : days[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}`, schedule: getSchedule(dateStr) })
  }
  return result
})

function bookSlot(scheduleId: number, slot: TimeSlot) {
  if (!auth.isLoggedIn) { message.warning('请先登录'); router.push('/login'); return }
  if (auth.role !== 'patient') { message.warning('仅患者可预约'); return }
  router.push({ name: 'BookAppointment', query: { doctorId: doctor.value?.id, date: weekDays.value.find(w => w.schedule?.id === scheduleId)?.date, startTime: fmtTime(slot.startTime) } })
}
</script>

<template>
  <PublicLayout>
    <div v-if="loading" class="flex justify-center py-20"><div class="w-8 h-8 border-4 border-[#1677ff] border-t-transparent rounded-full animate-spin" /></div>
    <div v-else-if="doctor" class="max-w-6xl mx-auto px-6 py-8">
      <!-- Doctor Info -->
      <div class="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-6">
        <div class="flex flex-col md:flex-row gap-6">
          <div class="w-24 h-24 rounded-full bg-[#1677ff]/10 flex items-center justify-center text-4xl font-bold text-[#1677ff] shrink-0 mx-auto md:mx-0">{{ doctor.user.name[0] }}</div>
          <div class="flex-1">
            <h1 class="text-2xl font-bold text-gray-800">{{ doctor.user.name }}</h1>
            <p class="text-gray-500 mb-2">{{ doctor.qualification || '医师' }}</p>
            <div class="flex flex-wrap gap-2 mb-3">
              <span v-for="dd in doctor.departments" :key="dd.department.id" class="text-xs bg-blue-50 text-[#1677ff] px-3 py-1 rounded-full">{{ dd.department.name }}</span>
            </div>
            <div class="flex items-center gap-6 text-sm text-gray-500">
              <span>⭐ {{ rating.average.toFixed(1) }} ({{ rating.total }}条评价)</span>
              <span>💰 ¥{{ doctor.consultationFee }}</span>
              <span>📅 {{ doctor.yearsOfExperience || 0 }}年经验</span>
              <span :class="`px-3 py-1 rounded-full text-xs ${doctor.isAvailable ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'}`">{{ doctor.isAvailable ? '可问诊' : '休息中' }}</span>
            </div>
          </div>
        </div>
        <p v-if="doctor.biography" class="mt-4 text-gray-600 leading-relaxed">{{ doctor.biography }}</p>
      </div>

      <!-- Schedule -->
      <div class="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-6">
        <h2 class="text-lg font-semibold mb-4">排班信息</h2>
        <div class="grid grid-cols-7 gap-2">
          <div v-for="day in weekDays" :key="day.date" class="text-center p-3 rounded-xl" :class="day.schedule?.isAvailable ? 'bg-blue-50' : 'bg-gray-50'">
            <div class="text-xs text-gray-500 mb-1">{{ day.label }}</div>
            <div v-if="day.schedule?.isAvailable">
              <button v-for="slot in day.schedule.timeSlots.filter(s => !s.isBooked).slice(0, 3)" :key="slot.id"
                class="block w-full text-xs bg-white border border-[#1677ff] text-[#1677ff] px-2 py-1 rounded mb-1 hover:bg-[#1677ff] hover:text-white transition-colors"
                @click="bookSlot(day.schedule!.id, slot)">
                {{ fmtTime(slot.startTime) }}
              </button>
              <div v-if="day.schedule.timeSlots.filter(s => !s.isBooked).length > 3" class="text-xs text-gray-400 mt-1">...</div>
            </div>
            <div v-else class="text-xs text-gray-300">暂无排班</div>
          </div>
        </div>
      </div>

      <!-- Reviews -->
      <div class="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        <h2 class="text-lg font-semibold mb-4">患者评价 ({{ rating.total }})</h2>
        <div v-if="reviews.length === 0" class="text-center py-8 text-gray-400">暂无评价</div>
        <div v-for="rev in reviews" :key="rev.id" class="border-b border-gray-100 last:border-0 py-4">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium">{{ rev.patient?.user.name[0] || '?' }}</div>
            <span class="text-sm font-medium">{{ rev.patient?.user.name || '匿名' }}</span>
            <span class="text-yellow-500 text-sm">{{ '⭐'.repeat(rev.rating) }}</span>
          </div>
          <p class="text-sm text-gray-600">{{ rev.comment || '默认评价' }}</p>
        </div>
      </div>
    </div>
  </PublicLayout>
</template>
