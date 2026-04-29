<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { doctorApi, type Doctor } from '@/api/doctors'
import { departmentApi, type Department } from '@/api/departments'
import { scheduleApi, type Schedule } from '@/api/schedules'
import { appointmentApi } from '@/api/appointments'
import { fmtTime } from '@/utils/time'
import { useMessage, NButton } from 'naive-ui'

const route = useRoute()
const router = useRouter()
const message = useMessage()
const step = ref(1)
const doctors = ref<Doctor[]>([])
const departments = ref<Department[]>([])
const schedules = ref<Schedule[]>([])

const form = ref({
  doctorId: Number(route.query.doctorId) || 0,
  departmentId: 0,
  appointmentDate: (route.query.date as string) || '',
  startTime: (route.query.startTime as string) || '',
  chiefComplaint: '',
})

const loading = ref(false)

onMounted(async () => {
  try {
    departments.value = await departmentApi.list()
    const res = await doctorApi.list({ limit: 100 })
    doctors.value = res.items
    if (form.value.doctorId) {
      await loadSchedules()
      step.value = 3
    }
  } catch {}
})

const weekDays = computed(() => {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const result: { date: string; label: string }[] = []
  const today = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(today); d.setDate(d.getDate() + i)
    const dateStr = d.toISOString().split('T')[0]
    result.push({ date: dateStr, label: i === 0 ? '今天' : days[d.getDay()] })
  }
  return result
})

const doctorDepartments = computed(() => {
  const doc = selectedDoctor.value
  return doc?.departments?.map(d => d.department) || []
})

const selectedDoctor = computed(() => doctors.value.find(d => d.id === form.value.doctorId))

async function loadSchedules() {
  if (!form.value.doctorId) return
  if (!form.value.departmentId && doctorDepartments.value.length) {
    form.value.departmentId = doctorDepartments.value[0].id
  }
  const today = new Date()
  const end = new Date(today); end.setDate(end.getDate() + 7)
  try {
    schedules.value = await scheduleApi.byDoctor(form.value.doctorId, {
      startDate: today.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    })
  } catch {}
}

const availableSlots = computed(() => {
  const schedule = schedules.value.find(s => s.date.startsWith(form.value.appointmentDate))
  return schedule?.timeSlots.filter(s => !s.isBooked) || []
})

async function submit() {
  if (!form.value.doctorId || !form.value.appointmentDate || !form.value.startTime) {
    message.warning('请选择预约信息'); return
  }
  loading.value = true
  try {
    await appointmentApi.create({
      doctorId: form.value.doctorId,
      departmentId: form.value.departmentId || doctorDepartments.value[0]?.id || departments.value[0]?.id || 1,
      appointmentDate: form.value.appointmentDate,
      startTime: form.value.startTime,
      chiefComplaint: form.value.chiefComplaint,
    })
    message.success('预约成功')
    router.push('/patient/appointments')
  } catch (e: any) { message.error(e.message) }
  finally { loading.value = false }
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">预约挂号</h1>
    <div class="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
      <!-- Step 1: Select Doctor -->
      <div v-if="step === 1">
        <h2 class="text-lg font-semibold mb-4">选择医生</h2>
        <div class="space-y-3 max-h-96 overflow-auto">
          <div v-for="doc in doctors" :key="doc.id"
            class="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-[#1677ff] cursor-pointer transition-all"
            :class="form.doctorId === doc.id ? 'border-[#1677ff] bg-blue-50' : ''"
            @click="form.doctorId = doc.id; form.departmentId = 0">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-full bg-[#1677ff]/10 flex items-center justify-center text-lg font-bold text-[#1677ff]">{{ doc.user.name[0] }}</div>
              <div>
                <div class="font-medium">{{ doc.user.name }}</div>
                <div class="text-sm text-gray-500">{{ doc.qualification || '医师' }}</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-semibold text-[#1677ff]">¥{{ doc.consultationFee }}</div>
              <div class="text-xs text-gray-400">{{ doc.yearsOfExperience || 0 }}年经验</div>
            </div>
          </div>
        </div>
        <div v-if="doctorDepartments.length > 1" class="mt-4">
          <label class="text-sm text-gray-600 mb-2 block">选择科室</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="dep in doctorDepartments" :key="dep.id"
              :class="`px-4 py-2 rounded-lg text-sm border transition-colors ${form.departmentId === dep.id ? 'bg-[#1677ff] text-white border-[#1677ff]' : 'border-gray-200 hover:border-[#1677ff]'}`"
              @click="form.departmentId = dep.id">{{ dep.name }}</button>
          </div>
        </div>
        <button v-if="form.doctorId" class="mt-6 bg-[#1677ff] text-white px-6 py-2 rounded-lg hover:bg-[#4096ff]" @click="step = 2; loadSchedules()">下一步</button>
      </div>

      <!-- Step 2: Select Date & Time -->
      <div v-if="step === 2">
        <h2 class="text-lg font-semibold mb-4">选择时间 - {{ selectedDoctor?.user.name }}</h2>
        <div class="flex flex-wrap gap-2 mb-4">
          <button v-for="(day, idx) in weekDays" :key="idx"
            :class="`px-4 py-2 rounded-lg text-sm border transition-colors ${form.appointmentDate === day.date ? 'bg-[#1677ff] text-white border-[#1677ff]' : 'border-gray-200 hover:border-[#1677ff]'}`"
            @click="form.appointmentDate = day.date; form.startTime = ''">
            <div class="font-medium">{{ day.label }}</div>
            <div class="text-xs opacity-60">{{ day.date.slice(5) }}</div>
          </button>
        </div>
        <div v-if="!form.appointmentDate" class="text-sm text-gray-400 mb-4">请先选择日期</div>
        <div v-else-if="availableSlots.length === 0" class="text-sm text-gray-400 mb-4">该日期暂无可用时段</div>
        <div v-else class="grid grid-cols-4 gap-2 mb-6">
          <button v-for="slot in availableSlots" :key="slot.id"
            :class="`px-4 py-2 rounded-lg text-sm border transition-colors ${form.startTime === fmtTime(slot.startTime) ? 'bg-[#1677ff] text-white border-[#1677ff]' : 'border-gray-200 hover:border-[#1677ff]'}`"
            @click="form.startTime = fmtTime(slot.startTime)">
            {{ fmtTime(slot.startTime) }}
          </button>
        </div>
        <div class="flex gap-3">
          <button class="border border-gray-200 px-6 py-2 rounded-lg hover:bg-gray-50" @click="step = 1">上一步</button>
          <button v-if="form.startTime" class="bg-[#1677ff] text-white px-6 py-2 rounded-lg hover:bg-[#4096ff]" @click="step = 3">下一步</button>
        </div>
      </div>

      <!-- Step 3: Confirm -->
      <div v-if="step === 3">
        <h2 class="text-lg font-semibold mb-4">确认预约</h2>
        <div class="bg-gray-50 rounded-xl p-6 mb-6">
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div><span class="text-gray-500">医生：</span><span class="font-medium">{{ selectedDoctor?.user.name }}</span></div>
            <div><span class="text-gray-500">科室：</span><span class="font-medium">{{ doctorDepartments.find(d => d.id === form.departmentId)?.name || doctorDepartments[0]?.name || '--' }}</span></div>
            <div><span class="text-gray-500">日期：</span><span class="font-medium">{{ form.appointmentDate }}</span></div>
            <div><span class="text-gray-500">时间：</span><span class="font-medium">{{ form.startTime }}</span></div>
            <div><span class="text-gray-500">费用：</span><span class="font-medium text-[#1677ff]">¥{{ selectedDoctor?.consultationFee }}</span></div>
          </div>
        </div>
        <div class="mb-6">
          <label class="text-sm text-gray-600 mb-2 block">病情描述（选填）</label>
          <textarea v-model="form.chiefComplaint" class="w-full border border-gray-200 rounded-lg p-3 text-sm resize-none" rows="3" placeholder="请简要描述您的症状或就诊需求..." />
        </div>
        <div class="flex gap-3">
          <button class="border border-gray-200 px-6 py-2 rounded-lg hover:bg-gray-50" @click="step = 2">上一步</button>
          <NButton type="primary" size="large" :loading="loading" @click="submit">确认预约</NButton>
        </div>
      </div>
    </div>
  </div>
</template>
