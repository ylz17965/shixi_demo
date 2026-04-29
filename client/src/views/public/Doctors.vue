<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { doctorApi, type Doctor } from '@/api/doctors'
import { departmentApi, type Department } from '@/api/departments'
import PublicLayout from '@/components/layout/PublicLayout.vue'

const router = useRouter()
const route = useRoute()
const doctors = ref<Doctor[]>([])
const departments = ref<Department[]>([])
const total = ref(0)
const page = ref(1)
const selectedDept = ref(Number(route.query.deptId) || 0)

async function load() {
  try {
    const res = await doctorApi.list({ page: page.value, limit: 12, departmentId: selectedDept.value || undefined })
    doctors.value = res.items; total.value = res.meta.total
  } catch {}
}

watch(selectedDept, () => { page.value = 1; load() })

onMounted(async () => {
  try { departments.value = await departmentApi.list() } catch {}
  await load()
})
</script>

<template>
  <PublicLayout>
    <div class="max-w-6xl mx-auto px-6 py-12">
      <h1 class="text-3xl font-bold text-gray-800 mb-2">找医生</h1>
      <p class="text-gray-500 mb-6">按科室筛选，找到适合您的专家</p>
      <div class="flex flex-wrap gap-2 mb-8">
        <button :class="`px-4 py-2 rounded-lg text-sm transition-colors ${selectedDept === 0 ? 'bg-[#1677ff] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1677ff]'}`"
          @click="selectedDept = 0">全部</button>
        <button v-for="dept in departments" :key="dept.id"
          :class="`px-4 py-2 rounded-lg text-sm transition-colors ${selectedDept === dept.id ? 'bg-[#1677ff] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-[#1677ff]'}`"
          @click="selectedDept = dept.id">{{ dept.name }}</button>
      </div>
      <div v-if="doctors.length === 0" class="text-center py-20 text-gray-400">暂无医生信息</div>
      <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="doc in doctors" :key="doc.id"
          class="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer"
          @click="router.push(`/doctors/${doc.id}`)">
          <div class="flex items-center gap-4 mb-3">
            <div class="w-14 h-14 rounded-full bg-[#1677ff]/10 flex items-center justify-center text-2xl font-bold text-[#1677ff]">{{ doc.user.name[0] }}</div>
            <div>
              <h3 class="font-semibold text-gray-800">{{ doc.user.name }}</h3>
              <p class="text-xs text-gray-500">{{ doc.qualification || '医师' }}</p>
            </div>
          </div>
          <div class="flex flex-wrap gap-1 mb-2">
            <span v-for="dd in doc.departments" :key="dd.department.id" class="text-xs bg-blue-50 text-[#1677ff] px-2 py-0.5 rounded">{{ dd.department.name }}</span>
          </div>
          <p class="text-sm text-gray-600 line-clamp-2 mb-3">{{ doc.biography || '暂无简介' }}</p>
          <div class="flex items-center justify-between text-sm">
            <span class="text-[#1677ff] font-semibold">¥{{ doc.consultationFee }}</span>
            <span class="text-gray-400">{{ doc.yearsOfExperience || 0 }}年经验</span>
            <span :class="`text-xs px-2 py-0.5 rounded ${doc.isAvailable ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'}`">
              {{ doc.isAvailable ? '可问诊' : '休息中' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </PublicLayout>
</template>
