<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { medicalRecordApi, type MedicalRecord } from '@/api/medical-records'
import { appointmentApi, type Appointment } from '@/api/appointments'
import { fmtTime } from '@/utils/time'
import { useMessage, NModal, NForm, NFormItem, NInput, NButton } from 'naive-ui'

const message = useMessage()
const appointments = ref<Appointment[]>([])
const records = ref<MedicalRecord[]>([])
const showCreate = ref(false)
const loading = ref(false)
const form = ref({ patientId: 0, appointmentId: 0, diagnosis: '', symptoms: '', treatmentPlan: '', doctorNotes: '' })

onMounted(async () => {
  try {
    const res = await appointmentApi.my()
    const items = (res as any).items ?? (res as any) ?? []
    appointments.value = items.filter((a: Appointment) => a.status === 'completed' || a.status === 'confirmed')
  } catch {}
})

async function createRecord() {
  if (!form.value.patientId || !form.value.diagnosis) { message.warning('请填写必要信息'); return }
  loading.value = true
  try {
    const payload = { ...form.value }
    if (!payload.appointmentId) delete payload.appointmentId
    await medicalRecordApi.create(payload)
    message.success('病历已创建')
    showCreate.value = false
    form.value = { patientId: 0, appointmentId: 0, diagnosis: '', symptoms: '', treatmentPlan: '', doctorNotes: '' }
  } catch (e: any) { message.error(e.message) }
  finally { loading.value = false }
}

function setAppointment(apt: Appointment) {
  form.value.patientId = apt.patientId
  form.value.appointmentId = apt.id
  showCreate.value = true
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-800">病历管理</h1>
    </div>

    <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
      <h2 class="text-lg font-semibold mb-4">已完成预约 - 填写病历</h2>
      <div v-if="appointments.length === 0" class="text-center py-8 text-gray-400">暂无已完成预约</div>
      <div v-else class="space-y-3">
        <div v-for="apt in appointments.filter(a => a.status !== 'cancelled')" :key="apt.id"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div>
            <div class="font-medium text-sm">{{ apt.patient?.user.name || '患者' }}</div>
            <div class="text-xs text-gray-500">{{ apt.appointmentDate }} {{ fmtTime(apt.startTime) }}</div>
          </div>
          <button class="text-sm bg-[#1677ff] text-white px-3 py-1 rounded-lg" @click="setAppointment(apt)">填写病历</button>
        </div>
      </div>
    </div>

    <NModal v-model:show="showCreate" title="填写病历" preset="card" style="width:600px">
      <NForm :model="form" label-placement="top">
        <NFormItem label="诊断" required>
          <NInput v-model:value="form.diagnosis" placeholder="诊断结果" />
        </NFormItem>
        <NFormItem label="症状">
          <NInput v-model:value="form.symptoms" type="textarea" rows="2" placeholder="患者症状" />
        </NFormItem>
        <NFormItem label="治疗方案">
          <NInput v-model:value="form.treatmentPlan" type="textarea" rows="3" placeholder="治疗方案" />
        </NFormItem>
        <NFormItem label="医生备注">
          <NInput v-model:value="form.doctorNotes" type="textarea" rows="2" placeholder="备注" />
        </NFormItem>
      </NForm>
      <template #footer>
        <div class="flex justify-end gap-2">
          <NButton @click="showCreate = false">取消</NButton>
          <NButton type="primary" :loading="loading" @click="createRecord">保存病历</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>
