<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { appointmentApi, type Appointment } from '@/api/appointments'
import { fmtTime } from '@/utils/time'
import { useMessage, NModal, NButton, NInput } from 'naive-ui'

const router = useRouter()
const message = useMessage()
const appointments = ref<Appointment[]>([])
const showCancel = ref(false)
const cancelId = ref(0)
const cancelReason = ref('')

onMounted(async () => {
  try {
    const res = await appointmentApi.my()
    appointments.value = (res as any).items ?? (res as any) ?? []
  } catch {}
})

const statusMap: Record<string, string> = {
  pending: '待确认', confirmed: '已确认', completed: '已完成', cancelled: '已取消',
}
const statusColor: Record<string, string> = {
  pending: 'bg-yellow-50 text-yellow-600', confirmed: 'bg-green-50 text-green-600',
  completed: 'bg-blue-50 text-blue-600', cancelled: 'bg-red-50 text-red-600',
}

function openCancel(id: number) { cancelId.value = id; showCancel.value = true }

async function confirmCancel() {
  try {
    await appointmentApi.cancel(cancelId.value, { reason: cancelReason.value || undefined })
    message.success('已取消')
    showCancel.value = false
    const res = await appointmentApi.my()
    appointments.value = (res as any).items ?? (res as any) ?? []
  } catch (e: any) { message.error(e.message) }
}

function startConsultation(apt: Appointment) {
  router.push(`/patient/consultation/${apt.id}`)
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">我的预约</h1>
    <div v-if="appointments.length === 0" class="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100">
      <div class="text-4xl mb-3">📋</div>
      <p>暂无预约记录</p>
      <button class="mt-4 text-[#1677ff] text-sm hover:underline" @click="router.push('/patient/book')">去预约</button>
    </div>
    <div v-else class="space-y-4">
      <div v-for="apt in appointments" :key="apt.id" class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div class="flex items-start justify-between mb-3">
          <div>
            <div class="font-semibold text-gray-800">{{ apt.doctor?.user.name || '医生' }}</div>
            <div class="text-sm text-gray-500">{{ apt.department?.name || '科室' }} · {{ apt.doctor?.departments?.[0]?.department?.name || apt.doctor?.user.name || '' }}</div>
          </div>
          <span :class="`text-xs px-3 py-1 rounded-full ${statusColor[apt.status] || ''}`">{{ statusMap[apt.status] || apt.status }}</span>
        </div>
        <div class="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <span>📅 {{ apt.appointmentDate }}</span>
          <span>⏰ {{ fmtTime(apt.startTime) }}</span>
        </div>
        <p v-if="apt.chiefComplaint" class="text-sm text-gray-500 bg-gray-50 rounded-lg p-3 mb-3">{{ apt.chiefComplaint }}</p>
        <div class="flex gap-2">
          <button v-if="apt.status === 'confirmed'" class="text-sm bg-[#1677ff] text-white px-4 py-1.5 rounded-lg hover:bg-[#4096ff]" @click="startConsultation(apt)">开始问诊</button>
          <button v-if="apt.status === 'pending' || apt.status === 'confirmed'" class="text-sm border border-red-200 text-red-500 px-4 py-1.5 rounded-lg hover:bg-red-50" @click="openCancel(apt.id)">取消预约</button>
        </div>
      </div>
    </div>

    <NModal v-model:show="showCancel" title="取消预约" preset="card" style="width:400px">
      <p class="text-sm text-gray-600 mb-3">确定要取消此预约吗？</p>
      <NInput v-model:value="cancelReason" placeholder="取消原因（选填）" />
      <template #footer>
        <div class="flex justify-end gap-2">
          <NButton @click="showCancel = false">返回</NButton>
          <NButton type="error" @click="confirmCancel">确认取消</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>
