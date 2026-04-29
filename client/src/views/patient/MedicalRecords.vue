<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { medicalRecordApi, type MedicalRecord } from '@/api/medical-records'
import { patientApi, type Patient } from '@/api/patients'

const records = ref<MedicalRecord[]>([])
const patient = ref<Patient | null>(null)

onMounted(async () => {
  try {
    patient.value = await patientApi.me()
    const res = await medicalRecordApi.byPatient(patient.value.id)
    records.value = res.items
  } catch {}
})
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">我的病历</h1>
    <div v-if="records.length === 0" class="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100">
      <div class="text-4xl mb-3">📄</div>
      <p>暂无病历记录</p>
    </div>
    <div v-else class="space-y-4">
      <div v-for="rec in records" :key="rec.id" class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div class="flex justify-between items-start mb-3">
          <div>
            <span class="text-sm text-gray-500">就诊医生：</span>
            <span class="font-medium text-gray-800">{{ rec.doctor?.user.name || '--' }}</span>
          </div>
          <span class="text-xs text-gray-400">{{ new Date(rec.createdAt).toLocaleDateString('zh-CN') }}</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <div class="text-gray-500 mb-1">诊断</div>
            <div class="text-gray-800">{{ rec.diagnosis }}</div>
          </div>
          <div v-if="rec.symptoms">
            <div class="text-gray-500 mb-1">症状</div>
            <div class="text-gray-800">{{ rec.symptoms }}</div>
          </div>
          <div v-if="rec.treatmentPlan" class="md:col-span-2">
            <div class="text-gray-500 mb-1">治疗方案</div>
            <div class="text-gray-800 whitespace-pre-wrap">{{ rec.treatmentPlan }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
