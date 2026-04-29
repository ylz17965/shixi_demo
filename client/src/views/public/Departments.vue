<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { departmentApi, type Department } from '@/api/departments'
import PublicLayout from '@/components/layout/PublicLayout.vue'

const router = useRouter()
const departments = ref<Department[]>([])

onMounted(async () => {
  try { departments.value = await departmentApi.list() } catch {}
})
</script>

<template>
  <PublicLayout>
    <div class="max-w-6xl mx-auto px-6 py-12">
      <h1 class="text-3xl font-bold text-gray-800 mb-2">科室导航</h1>
      <p class="text-gray-500 mb-8">选择科室，查找对应专家医生</p>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div v-for="dept in departments" :key="dept.id"
          class="bg-white rounded-xl p-6 text-center shadow-sm border border-gray-100 hover:shadow-md hover:border-[#1677ff]/20 transition-all cursor-pointer"
          @click="router.push(`/doctors?deptId=${dept.id}`)">
          <div class="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-3xl mx-auto mb-3">{{ dept.iconUrl || '🏥' }}</div>
          <h3 class="font-medium text-gray-800">{{ dept.name }}</h3>
          <p class="text-xs text-gray-400 mt-1">{{ dept.nameEn }}</p>
        </div>
      </div>
    </div>
  </PublicLayout>
</template>
