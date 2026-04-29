<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { scheduleApi, type Schedule } from '@/api/schedules'
import { doctorApi, type Doctor } from '@/api/doctors'
import { fmtTime } from '@/utils/time'
import { useMessage, NButton, NModal, NForm, NFormItem, NInput, NDatePicker } from 'naive-ui'

const message = useMessage()
const doctor = ref<Doctor | null>(null)
const schedules = ref<Schedule[]>([])
const showCreate = ref(false)
const loading = ref(false)
const form = ref({ date: null as number | null, timeSlots: [{ startTime: '09:00', endTime: '09:30' }] })

onMounted(async () => {
  try {
    doctor.value = await doctorApi.me()
    await loadSchedules()
  } catch {}
})

async function loadSchedules() {
  const today = new Date()
  const end = new Date(today); end.setMonth(end.getMonth() + 1)
  try {
    const data = await scheduleApi.byDoctor(doctor.value!.id, {
      startDate: today.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    })
    console.log('[schedules] doctorId:', doctor.value!.id, 'range:', today.toISOString().split('T')[0], '~', end.toISOString().split('T')[0])
    console.log('[schedules] raw data:', JSON.stringify(data))
    let list = Array.isArray(data) ? data : (data as any)?.items ?? []
    if (list.length === 0) {
      console.log('[schedules] empty with date filter, trying without...')
      const all = await scheduleApi.byDoctor(doctor.value!.id)
      list = Array.isArray(all) ? all : (all as any)?.items ?? []
      console.log('[schedules] all schedules:', JSON.stringify(list))
    }
    schedules.value = list
    console.log('[schedules] final length:', schedules.value.length)
  } catch (e: any) {
    console.error('[schedules] load error:', e.message)
  }
}

const defaultTimeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
]

function toDateStr(ts: number | null) {
  if (!ts) return ''
  const d = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function toggleSlot(dateTs: number | null, time: string) {
  const date = toDateStr(dateTs)
  if (!date) return
  const existing = schedules.value.find(s => s.date.startsWith(date))
  if (existing) {
    const has = existing.timeSlots.find(t => fmtTime(t.startTime) === time && !t.isBooked)
    if (has) { message.warning('该时段已有预约，无法删除'); return }
  }
  const slots = form.value.timeSlots
  const idx = slots.findIndex(s => s.startTime === time)
  if (idx >= 0) slots.splice(idx, 1)
  else slots.push({ startTime: time, endTime: time.replace(/:00/, ':30') })
}

async function createSchedule() {
  if (!form.value.date || form.value.timeSlots.length === 0) { message.warning('请选择日期和时段'); return }
  loading.value = true
  try {
    const date = toDateStr(form.value.date)
    await scheduleApi.create({ date, timeSlots: form.value.timeSlots })
    message.success('排班已创建')
    showCreate.value = false
    await loadSchedules()
    form.value.date = null
    form.value.timeSlots = [{ startTime: '09:00', endTime: '09:30' }]
  } catch (e: any) {
      if (e.message?.includes('Conflict') || e.message?.includes('already exists')) {
        message.warning('该日期已有排班')
      } else {
        message.error(e.message)
      }
    }
    finally { loading.value = false }
  }

async function deleteSchedule(id: number) {
  try {
    await scheduleApi.remove(id)
    message.success('已删除')
    await loadSchedules()
  } catch (e: any) { message.error(e.message) }
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${d.getMonth() + 1}/${d.getDate()} ${days[d.getDay()]}`
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-800">排班管理</h1>
      <button class="bg-[#1677ff] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#4096ff]" @click="showCreate = true">添加排班</button>
    </div>

    <div v-if="schedules.length === 0" class="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100">
      <div class="text-4xl mb-3">📅</div>
      <p>暂无排班，请添加排班</p>
    </div>
    <div v-else class="space-y-4">
      <div v-for="s in schedules" :key="s.id" class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div class="flex items-center justify-between mb-3">
          <div class="font-semibold">{{ formatDate(s.date) }}</div>
          <div class="flex gap-2">
            <span :class="`text-xs px-2 py-0.5 rounded-full ${s.isAvailable ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`">{{ s.isAvailable ? '可接诊' : '休息' }}</span>
            <button class="text-xs text-red-500 hover:underline" @click="deleteSchedule(s.id)">删除</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <span v-for="slot in s.timeSlots" :key="slot.id"
            :class="`px-3 py-1 rounded-lg text-xs ${slot.isBooked ? 'bg-gray-100 text-gray-400 line-through' : 'bg-green-50 text-green-600'}`">
            {{ fmtTime(slot.startTime) }}
          </span>
        </div>
      </div>
    </div>

    <NModal v-model:show="showCreate" title="添加排班" preset="card" style="width:500px">
      <NForm :model="form" label-placement="top">
        <NFormItem label="日期">
          <NDatePicker v-model:value="form.date" type="date" style="width:100%" />
        </NFormItem>
        <NFormItem label="可用时段">
          <div class="grid grid-cols-4 gap-2 w-full">
            <button v-for="time in defaultTimeSlots" :key="time" type="button"
              :class="`px-3 py-1.5 rounded-lg text-xs border transition-colors ${form.timeSlots.find(s => s.startTime === time) ? 'bg-[#1677ff] text-white border-[#1677ff]' : 'border-gray-200 hover:border-[#1677ff]'}`"
              @click="toggleSlot(form.date, time)">{{ time }}</button>
          </div>
        </NFormItem>
      </NForm>
      <template #footer>
        <div class="flex justify-end gap-2">
          <NButton @click="showCreate = false">取消</NButton>
          <NButton type="primary" :loading="loading" @click="createSchedule">创建</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>
