<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { departmentApi, type Department } from '@/api/departments'
import { doctorApi, type Doctor } from '@/api/doctors'
import PublicLayout from '@/components/layout/PublicLayout.vue'

const router = useRouter()
const departments = ref<Department[]>([])
const doctors = ref<Doctor[]>([])

onMounted(async () => {
  try {
    departments.value = await departmentApi.list()
    const res = await doctorApi.list({ limit: 6 })
    doctors.value = res.items
  } catch {}
})
</script>

<template>
  <PublicLayout>
    <!-- Hero -->
    <section class="bg-gradient-to-br from-[#1677ff] to-[#0958d9] text-white py-20 px-6">
      <div class="max-w-5xl mx-auto text-center">
        <h1 class="text-4xl md:text-5xl font-bold mb-4">在线医疗问诊平台</h1>
        <p class="text-lg md:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">足不出户，轻松问诊。汇聚三甲医院专家，提供专业、便捷的在线医疗服务。</p>
        <div class="flex gap-4 justify-center">
          <button class="bg-white text-[#1677ff] px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors" @click="router.push('/register')">免费注册</button>
          <button class="border-2 border-white/30 text-white px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition-colors" @click="router.push('/doctors')">查找医生</button>
        </div>
      </div>
    </section>

    <!-- Departments -->
    <section class="py-16 px-6 max-w-6xl mx-auto">
      <h2 class="text-2xl font-bold text-center mb-10">科室导航</h2>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div v-for="dept in departments.slice(0, 8)" :key="dept.id"
          class="bg-white rounded-xl p-6 text-center shadow-sm border border-gray-100 hover:shadow-md hover:border-[#1677ff]/20 transition-all cursor-pointer"
          @click="router.push(`/doctors?deptId=${dept.id}`)">
          <div class="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-2xl mx-auto mb-3">{{ dept.iconUrl || '🏥' }}</div>
          <h3 class="font-medium text-gray-800">{{ dept.name }}</h3>
        </div>
      </div>
      <div class="text-center mt-6">
        <button class="text-[#1677ff] text-sm hover:underline" @click="router.push('/departments')">查看全部科室 →</button>
      </div>
    </section>

    <!-- Doctors -->
    <section class="py-16 px-6 bg-white">
      <div class="max-w-6xl mx-auto">
        <h2 class="text-2xl font-bold text-center mb-10">推荐医生</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div v-for="doc in doctors" :key="doc.id"
            class="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all cursor-pointer"
            @click="router.push(`/doctors/${doc.id}`)">
            <div class="flex items-center gap-4 mb-3">
              <div class="w-14 h-14 rounded-full bg-[#1677ff]/10 flex items-center justify-center text-2xl font-bold text-[#1677ff]">{{ doc.user.name[0] }}</div>
              <div>
                <h3 class="font-semibold text-gray-800">{{ doc.user.name }}</h3>
                <p class="text-xs text-gray-500">{{ doc.qualification || '医师' }}</p>
              </div>
            </div>
            <p class="text-sm text-gray-600 line-clamp-2 mb-3">{{ doc.biography || '暂无简介' }}</p>
            <div class="flex items-center justify-between text-sm">
              <span class="text-[#1677ff] font-semibold">¥{{ doc.consultationFee }}</span>
              <span class="text-gray-400">{{ doc.yearsOfExperience || 0 }}年经验</span>
            </div>
          </div>
        </div>
        <div class="text-center mt-6">
          <button class="text-[#1677ff] text-sm hover:underline" @click="router.push('/doctors')">查看更多医生 →</button>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="py-16 px-6 max-w-6xl mx-auto">
      <h2 class="text-2xl font-bold text-center mb-10">为什么选择我们</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="text-center p-6">
          <div class="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-3xl mx-auto mb-4">👨‍⚕️</div>
          <h3 class="font-semibold mb-2">专业医生团队</h3>
          <p class="text-sm text-gray-500">汇聚各地三甲医院专家，严格资质审核，确保医疗服务质量</p>
        </div>
        <div class="text-center p-6">
          <div class="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center text-3xl mx-auto mb-4">📱</div>
          <h3 class="font-semibold mb-2">在线便捷问诊</h3>
          <p class="text-sm text-gray-500">随时随地在线预约，图文、语音、视频多种问诊方式可选</p>
        </div>
        <div class="text-center p-6">
          <div class="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center text-3xl mx-auto mb-4">🔒</div>
          <h3 class="font-semibold mb-2">隐私安全保障</h3>
          <p class="text-sm text-gray-500">严格保护患者隐私，数据加密传输，符合医疗信息安全标准</p>
        </div>
      </div>
    </section>
  </PublicLayout>
</template>
