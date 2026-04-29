<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { prescriptionApi, type Prescription } from '@/api/prescriptions'
import { patientApi, type Patient } from '@/api/patients'
import { NModal } from 'naive-ui'

const prescriptions = ref<Prescription[]>([])
const patient = ref<Patient | null>(null)
const selected = ref<Prescription | null>(null)
const showDetail = ref(false)

onMounted(async () => {
  try {
    patient.value = await patientApi.me()
    const res = await prescriptionApi.byPatient(patient.value.id)
    prescriptions.value = res.items
  } catch {}
})

function openDetail(p: Prescription) { selected.value = p; showDetail.value = true }
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">我的处方</h1>
    <div v-if="prescriptions.length === 0" class="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100">
      <div class="text-4xl mb-3">💊</div>
      <p>暂无处方记录</p>
    </div>
    <div v-else class="space-y-4">
      <div v-for="p in prescriptions" :key="p.id"
        class="bg-white rounded-xl p-5 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all"
        @click="openDetail(p)">
        <div class="flex justify-between items-start mb-2">
          <div>
            <span class="font-medium text-gray-800">{{ p.diagnosisSummary || '处方' }}</span>
            <span class="text-xs text-gray-400 ml-3">{{ new Date(p.issuedAt).toLocaleDateString('zh-CN') }}</span>
          </div>
          <span :class="`text-xs px-2 py-0.5 rounded-full ${p.isActive ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'}`">
            {{ p.isActive ? '有效' : '已停用' }}
          </span>
        </div>
        <p class="text-sm text-gray-500">开具医生：{{ p.doctor?.user.name || '--' }}</p>
        <div class="text-sm text-gray-500 mt-1">{{ p.items?.length || 0 }}种药品</div>
      </div>
    </div>

    <NModal v-model:show="showDetail" preset="card" title="处方详情" style="width:600px">
      <div v-if="selected">
        <div class="mb-4">
          <p class="text-sm text-gray-500">诊断摘要：<span class="text-gray-800">{{ selected.diagnosisSummary || '--' }}</span></p>
          <p class="text-sm text-gray-500">开具医生：<span class="text-gray-800">{{ selected.doctor?.user.name || '--' }}</span></p>
          <p class="text-sm text-gray-500">开具日期：<span class="text-gray-800">{{ new Date(selected.issuedAt).toLocaleDateString('zh-CN') }}</span></p>
        </div>
        <div v-if="selected.notes" class="bg-yellow-50 p-3 rounded-lg text-sm text-yellow-700 mb-4">{{ selected.notes }}</div>
        <table class="w-full text-sm">
          <thead><tr class="border-b text-gray-500"><th class="text-left pb-2">药品名称</th><th class="text-left pb-2">用量</th><th class="text-left pb-2">频次</th><th class="text-left pb-2">天数</th></tr></thead>
          <tbody>
            <tr v-for="item in selected.items" :key="item.id" class="border-b border-gray-50">
              <td class="py-2 font-medium">{{ item.medicineName }}</td>
              <td class="py-2 text-gray-600">{{ item.dosage }}</td>
              <td class="py-2 text-gray-600">{{ item.frequency }}</td>
              <td class="py-2 text-gray-600">{{ item.duration }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </NModal>
  </div>
</template>
