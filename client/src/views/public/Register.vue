<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { NForm, NFormItem, NInput, NButton, NRadio, NRadioGroup, NAlert, useMessage } from 'naive-ui'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const message = useMessage()
const { register } = useAuth()
const loading = ref(false)
const error = ref('')
const form = ref({ name: '', email: '', password: '', phone: '', role: 'patient' as const })

async function handleRegister() {
  if (!form.value.name || !form.value.email || !form.value.password) { error.value = '请填写完整信息'; return }
  loading.value = true; error.value = ''
  try {
    await register(form.value)
    message.success('注册成功')
  } catch (e: any) {
    error.value = e.message || '注册失败'
  } finally { loading.value = false }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
      <div class="text-center mb-8">
        <div class="w-12 h-12 rounded-xl bg-[#1677ff] flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">M</div>
        <h1 class="text-2xl font-bold text-gray-800">创建账户</h1>
        <p class="text-sm text-gray-500 mt-1">注册 MedConsult 账户开始问诊</p>
      </div>
      <NAlert v-if="error" type="error" :title="error" closable class="mb-4" @close="error = ''" />
      <NForm :model="form" label-placement="top">
        <NFormItem label="身份">
          <NRadioGroup v-model:value="form.role">
            <NRadio value="patient">患者</NRadio>
            <NRadio value="doctor">医生</NRadio>
          </NRadioGroup>
        </NFormItem>
        <NFormItem label="姓名">
          <NInput v-model:value="form.name" placeholder="请输入姓名" size="large" />
        </NFormItem>
        <NFormItem label="邮箱">
          <NInput v-model:value="form.email" placeholder="请输入邮箱" size="large" />
        </NFormItem>
        <NFormItem label="手机号（选填）">
          <NInput v-model:value="form.phone" placeholder="请输入手机号" size="large" />
        </NFormItem>
        <NFormItem label="密码">
          <NInput v-model:value="form.password" type="password" placeholder="请设置密码" size="large" show-password-on="click" />
        </NFormItem>
        <NButton type="primary" size="large" block :loading="loading" @click="handleRegister" class="mt-2">注册</NButton>
      </NForm>
      <p class="text-center text-sm text-gray-500 mt-6">
        已有账户？
        <a class="text-[#1677ff] cursor-pointer hover:underline" @click="router.push('/login')">立即登录</a>
      </p>
    </div>
  </div>
</template>
