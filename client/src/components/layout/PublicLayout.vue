<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/pinia/auth.store'

const router = useRouter()
const auth = useAuthStore()
</script>

<template>
  <div class="public-layout min-h-screen flex flex-col">
    <header class="h-16 bg-white border-b border-gray-200 flex items-center px-6 sticky top-0 z-50">
      <div class="flex items-center gap-2 cursor-pointer" @click="router.push('/')">
        <div class="w-8 h-8 rounded-lg bg-[#1677ff] flex items-center justify-center text-white font-bold text-sm">M</div>
        <span class="font-semibold text-lg text-gray-800">MedConsult</span>
      </div>
      <nav class="hidden md:flex items-center gap-6 ml-10">
        <a class="text-sm text-gray-600 hover:text-[#1677ff] cursor-pointer transition-colors" @click="router.push('/departments')">科室导航</a>
        <a class="text-sm text-gray-600 hover:text-[#1677ff] cursor-pointer transition-colors" @click="router.push('/doctors')">找医生</a>
      </nav>
      <div class="flex-1" />
      <div v-if="!auth.isLoggedIn" class="flex items-center gap-3">
        <button class="text-sm text-gray-600 hover:text-[#1677ff]" @click="router.push('/login')">登录</button>
        <button class="text-sm bg-[#1677ff] text-white px-4 py-1.5 rounded-lg hover:bg-[#4096ff] transition-colors" @click="router.push('/register')">注册</button>
      </div>
      <div v-else class="flex items-center gap-3">
        <span class="text-sm text-gray-600">{{ auth.user?.name }}</span>
        <button class="text-sm text-[#1677ff]" @click="router.push(auth.role === 'patient' ? '/patient' : auth.role === 'doctor' ? '/doctor' : '/admin')">进入工作台</button>
      </div>
    </header>
    <main class="flex-1">
      <slot />
    </main>
    <footer class="h-12 bg-white border-t border-gray-200 flex items-center justify-center text-xs text-gray-400">
      &copy; 2026 MedConsult. All rights reserved.
    </footer>
  </div>
</template>
