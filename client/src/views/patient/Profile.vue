<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { patientApi, type Patient } from '@/api/patients'
import { NForm, NFormItem, NInput, NButton, NSelect, NDatePicker, useMessage } from 'naive-ui'

const message = useMessage()
const patient = ref<Patient | null>(null)
const loading = ref(false)
const form = ref({
  dateOfBirth: null as number | null, gender: null as string | null, bloodType: null as string | null,
  allergies: '', medicalHistory: '', emergencyContact: '', emergencyPhone: '',
})

onMounted(async () => {
  try {
    patient.value = await patientApi.me()
    if (patient.value) {
      form.value.dateOfBirth = patient.value.dateOfBirth
        ? new Date(patient.value.dateOfBirth).getTime()
        : null
      form.value.gender = patient.value.gender || null
      form.value.bloodType = patient.value.bloodType || null
      form.value.allergies = patient.value.allergies || ''
      form.value.medicalHistory = patient.value.medicalHistory || ''
      form.value.emergencyContact = patient.value.emergencyContact || ''
      form.value.emergencyPhone = patient.value.emergencyPhone || ''
    }
  } catch {}
})

async function save() {
  loading.value = true
  try {
    const payload: Record<string, any> = {}
    for (const [k, v] of Object.entries(form.value)) {
      if (v !== null && v !== '') payload[k] = v
    }
    if (typeof form.value.dateOfBirth === 'number') {
      const d = new Date(form.value.dateOfBirth)
      const pad = (n: number) => String(n).padStart(2, '0')
      payload.dateOfBirth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T00:00:00.000Z`
    }
    await patientApi.updateMe(payload)
    message.success('保存成功')
  } catch (e: any) {
    const errMsg = typeof e.message === 'string' ? e.message : JSON.stringify(e.message)
    message.error(errMsg)
  }
  finally { loading.value = false }
}

const genderOptions = [{ label: '男', value: 'male' }, { label: '女', value: 'female' }]
const bloodOptions = [
  { label: 'A型', value: 'A' }, { label: 'B型', value: 'B' },
  { label: 'AB型', value: 'AB' }, { label: 'O型', value: 'O' },
]
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">个人资料</h1>
    <div class="bg-white rounded-xl p-8 shadow-sm border border-gray-100 max-w-2xl">
      <div class="flex items-center gap-4 mb-8">
        <div class="w-16 h-16 rounded-full bg-[#1677ff]/10 flex items-center justify-center text-3xl font-bold text-[#1677ff]">{{ patient?.user.name?.[0] || '?' }}</div>
        <div>
          <h2 class="text-lg font-semibold">{{ patient?.user.name }}</h2>
          <p class="text-sm text-gray-500">{{ patient?.user.email }}</p>
        </div>
      </div>
      <NForm :model="form" label-placement="top">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NFormItem label="出生日期">
            <NDatePicker v-model:value="form.dateOfBirth" value-format="yyyy-MM-dd" placeholder="选择出生日期" clearable class="w-full" />
          </NFormItem>
          <NFormItem label="性别">
            <NSelect v-model:value="form.gender" :options="genderOptions" placeholder="选择性别" />
          </NFormItem>
          <NFormItem label="血型">
            <NSelect v-model:value="form.bloodType" :options="bloodOptions" placeholder="选择血型" />
          </NFormItem>
          <NFormItem label="过敏史">
            <NInput v-model:value="form.allergies" placeholder="如有过敏史请填写" />
          </NFormItem>
        </div>
        <NFormItem label="既往病史">
          <NInput v-model:value="form.medicalHistory" type="textarea" rows="3" placeholder="请描述既往病史" />
        </NFormItem>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NFormItem label="紧急联系人">
            <NInput v-model:value="form.emergencyContact" placeholder="联系人姓名" />
          </NFormItem>
          <NFormItem label="紧急联系电话">
            <NInput v-model:value="form.emergencyPhone" placeholder="联系电话" />
          </NFormItem>
        </div>
        <NButton type="primary" size="large" :loading="loading" @click="save" class="mt-4">保存</NButton>
      </NForm>
    </div>
  </div>
</template>
