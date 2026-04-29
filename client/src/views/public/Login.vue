<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { NForm, NFormItem, NInput, NButton, NAlert, useMessage } from 'naive-ui'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const message = useMessage()
const { login } = useAuth()
const loading = ref(false)
const error = ref('')
const form = ref({ email: '', password: '' })

async function handleLogin() {
  if (!form.value.email || !form.value.password) { error.value = '请填写完整信息'; return }
  loading.value = true; error.value = ''
  try {
    await login(form.value)
    message.success('登录成功')
  } catch (e: any) {
    error.value = e.message || '登录失败'
  } finally { loading.value = false }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
      <div class="text-center mb-8">
        <div class="w-12 h-12 rounded-xl bg-[#1677ff] flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">M</div>
        <h1 class="text-2xl font-bold text-gray-800">欢迎回来</h1>
        <p class="text-sm text-gray-500 mt-1">登录您的 MedConsult 账户</p>
      </div>
      <NAlert v-if="error" type="error" :title="error" closable class="mb-4" @close="error = ''" />
      <NForm :model="form" label-placement="top">
        <NFormItem label="邮箱">
          <NInput v-model:value="form.email" placeholder="请输入邮箱" size="large" />
        </NFormItem>
        <NFormItem label="密码">
          <NInput v-model:value="form.password" type="password" placeholder="请输入密码" size="large" show-password-on="click" />
        </NFormItem>
        <NButton type="primary" size="large" block :loading="loading" @click="handleLogin" class="mt-2">登录</NButton>
      </NForm>
      <p class="text-center text-sm text-gray-500 mt-6">
        还没有账户？
        <a class="text-[#1677ff] cursor-pointer hover:underline" @click="router.push('/register')">立即注册</a>
      </p>
    </div>
  </div>
</template>
