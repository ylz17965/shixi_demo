<script setup lang="ts">
import AppSidebar from './AppSidebar.vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/pinia/auth.store'

const router = useRouter()
const auth = useAuthStore()

function goHome() {
  const home: Record<string, string> = { patient: '/patient', doctor: '/doctor', admin: '/admin' }
  router.push(home[auth.role] || '/')
}
</script>

<template>
  <div class="layout flex h-screen overflow-hidden">
    <AppSidebar />
    <div class="flex-1 flex flex-col overflow-hidden">
      <header class="h-14 bg-white border-b border-gray-200 flex items-center px-6 shrink-0">
        <button class="md:hidden mr-3 text-lg" @click="goHome">☰</button>
        <div class="flex-1" />
      </header>
      <main class="flex-1 overflow-auto p-6 bg-gray-50">
        <router-view />
      </main>
    </div>
  </div>
</template>
