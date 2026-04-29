<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { doctorApi, type Doctor } from '@/api/doctors'
import { departmentApi, type Department } from '@/api/departments'
import { NForm, NFormItem, NInput, NButton, NInputNumber, NSwitch, NSelect, useMessage } from 'naive-ui'

const message = useMessage()
const doctor = ref<Doctor | null>(null)
const departments = ref<Department[]>([])
const loading = ref(false)
const form = ref({
  licenseNumber: '', qualification: '', biography: '',
  consultationFee: 0, yearsOfExperience: 0, isAvailable: true,
})
const selectedDeptIds = ref<number[]>([])

const deptOptions = computed(() =>
  departments.value.map(d => ({ label: d.name, value: d.id }))
)

onMounted(async () => {
  try {
    departments.value = await departmentApi.list()
  } catch {}
  try {
    doctor.value = await doctorApi.me()
    if (doctor.value) {
      form.value.licenseNumber = doctor.value.licenseNumber || ''
      form.value.qualification = doctor.value.qualification || ''
      form.value.biography = doctor.value.biography || ''
      form.value.consultationFee = Number(doctor.value.consultationFee) || 0
      form.value.yearsOfExperience = doctor.value.yearsOfExperience || 0
      form.value.isAvailable = doctor.value.isAvailable
      selectedDeptIds.value = doctor.value.departments?.map(d => d.department.id) || []
    }
  } catch {}
})

async function save() {
  loading.value = true
  try {
    await doctorApi.updateMe(form.value)
    await doctorApi.assignDepartments(selectedDeptIds.value)
    message.success('保存成功')
  } catch (e: any) { message.error(e.message) }
  finally { loading.value = false }
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">个人资料</h1>
    <div class="bg-white rounded-xl p-8 shadow-sm border border-gray-100 max-w-2xl">
      <div class="flex items-center gap-4 mb-8">
        <div class="w-16 h-16 rounded-full bg-[#1677ff]/10 flex items-center justify-center text-3xl font-bold text-[#1677ff]">{{ doctor?.user.name?.[0] || '?' }}</div>
        <div>
          <h2 class="text-lg font-semibold">{{ doctor?.user.name }}</h2>
          <p class="text-sm text-gray-500">{{ doctor?.user.email }}</p>
        </div>
      </div>
      <NForm :model="form" label-placement="top">
        <NFormItem label="执业证号">
          <NInput v-model:value="form.licenseNumber" placeholder="执业证号" />
        </NFormItem>
        <NFormItem label="职称">
          <NInput v-model:value="form.qualification" placeholder="如：主任医师、副主任医师" />
        </NFormItem>
        <NFormItem label="个人简介">
          <NInput v-model:value="form.biography" type="textarea" rows="4" placeholder="个人简介" />
        </NFormItem>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NFormItem label="咨询费用 (¥)">
            <NInputNumber v-model:value="form.consultationFee" :min="0" style="width:100%" />
          </NFormItem>
          <NFormItem label="从业年限">
            <NInputNumber v-model:value="form.yearsOfExperience" :min="0" style="width:100%" />
          </NFormItem>
        </div>
        <NFormItem label="可接诊">
          <NSwitch v-model:value="form.isAvailable" />
        </NFormItem>
        <NFormItem label="所属科室">
          <NSelect v-model:value="selectedDeptIds" :options="deptOptions" multiple placeholder="选择科室" style="width:100%" />
        </NFormItem>
        <NButton type="primary" size="large" :loading="loading" @click="save" class="mt-4">保存</NButton>
      </NForm>
    </div>
  </div>
</template>
