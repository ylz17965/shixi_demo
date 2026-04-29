<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { prescriptionApi } from '@/api/prescriptions'
import { appointmentApi, type Appointment } from '@/api/appointments'
import { useMessage, NModal, NForm, NFormItem, NInput, NButton, NInputNumber, NSelect } from 'naive-ui'

const message = useMessage()
const appointments = ref<Appointment[]>([])
const showCreate = ref(false)
const loading = ref(false)

const patientOptions = computed(() =>
  appointments.value
    .filter(a => a.status === 'completed' || a.status === 'confirmed')
    .map(a => ({
      label: `${a.patient?.user.name || '未知'}(#${a.patientId}) ${(a.appointmentDate || '').slice(0, 10)}`,
      value: a.patientId,
    }))
    .filter((opt, i, arr) => arr.findIndex(o => o.value === opt.value) === i)
)

const form = ref({
  patientId: 0, diagnosisSummary: '', notes: '',
  items: [{ medicineName: '', dosage: '', frequency: '', duration: '', quantity: 1 }],
})

onMounted(async () => {
  try {
    const res = await appointmentApi.my()
    const list = (res as any).items ?? (res as any) ?? []
    appointments.value = list.filter((a: Appointment) => a.status === 'completed' || a.status === 'confirmed')
  } catch {}
})

function addItem() {
  form.value.items.push({ medicineName: '', dosage: '', frequency: '', duration: '', quantity: 1 })
}

function removeItem(idx: number) {
  form.value.items.splice(idx, 1)
}

async function createPrescription() {
  if (!form.value.patientId || !form.value.items[0]?.medicineName) { message.warning('请填写必要信息'); return }
  loading.value = true
  try {
    await prescriptionApi.create(form.value)
    message.success('处方已创建')
    showCreate.value = false
    form.value = { patientId: 0, diagnosisSummary: '', notes: '', items: [{ medicineName: '', dosage: '', frequency: '', duration: '', quantity: 1 }] }
  } catch (e: any) { message.error(e.message) }
  finally { loading.value = false }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-800">处方管理</h1>
      <button class="bg-[#1677ff] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#4096ff]" @click="showCreate = true">开处方</button>
    </div>

    <div class="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100" v-if="!showCreate">
      <div class="text-4xl mb-3">💊</div>
      <p>点击开处方创建新处方</p>
    </div>

    <NModal v-model:show="showCreate" title="开处方" preset="card" style="width:700px">
      <NForm :model="form" label-placement="top">
        <NFormItem label="选择患者" required>
          <NSelect v-model:value="form.patientId" :options="patientOptions" placeholder="选择就诊患者" filterable />
        </NFormItem>
        <NFormItem label="诊断摘要">
          <NInput v-model:value="form.diagnosisSummary" placeholder="诊断摘要" />
        </NFormItem>
        <NFormItem label="备注">
          <NInput v-model:value="form.notes" type="textarea" rows="2" placeholder="备注" />
        </NFormItem>
        <div class="font-medium text-sm mb-2">药品列表</div>
        <div v-for="(item, idx) in form.items" :key="idx" class="bg-gray-50 rounded-lg p-4 mb-3">
          <div class="flex justify-between mb-2">
            <span class="text-sm font-medium">药品 {{ idx + 1 }}</span>
            <button v-if="form.items.length > 1" class="text-xs text-red-500" @click="removeItem(idx)">删除</button>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-5 gap-2">
            <NInput v-model:value="item.medicineName" placeholder="药品名称" />
            <NInput v-model:value="item.dosage" placeholder="用量" />
            <NInput v-model:value="item.frequency" placeholder="频次" />
            <NInput v-model:value="item.duration" placeholder="天数" />
            <NInputNumber v-model:value="item.quantity" placeholder="数量" :min="1" style="width:100%" />
          </div>
        </div>
        <NButton quaternary size="small" @click="addItem" class="mb-4">+ 添加药品</NButton>
      </NForm>
      <template #footer>
        <div class="flex justify-end gap-2">
          <NButton @click="showCreate = false">取消</NButton>
          <NButton type="primary" :loading="loading" @click="createPrescription">保存处方</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>
