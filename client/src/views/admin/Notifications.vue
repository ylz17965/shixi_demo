<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { notificationApi, type Notification } from '@/api/notifications'
import { NModal, NButton, NForm, NFormItem, NInput, NSelect, useMessage } from 'naive-ui'

const message = useMessage()
const notifications = ref<Notification[]>([])
const showCreate = ref(false)
const loading = ref(false)
const form = ref({ title: '', titleEn: '', content: '', type: 'system' })

onMounted(async () => {
  try {
    const res = await notificationApi.my({ limit: 50 })
    notifications.value = res.items
  } catch {}
})

const typeOptions = [
  { label: '系统通知', value: 'system' },
  { label: '预约提醒', value: 'appointment' },
  { label: '问诊提醒', value: 'consultation' },
  { label: '活动通知', value: 'promotion' },
]

async function createNotif() {
  if (!form.value.title) { message.warning('请输入标题'); return }
  loading.value = true
  try {
    await notificationApi.create(form.value as any)
    message.success('通知已发送')
    showCreate.value = false
    form.value = { title: '', titleEn: '', content: '', type: 'system' }
    const res = await notificationApi.my({ limit: 50 })
    notifications.value = res.items
  } catch (e: any) { message.error(e.message) }
  finally { loading.value = false }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-800">通知管理</h1>
      <button class="bg-[#1677ff] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#4096ff]" @click="showCreate = true">发送通知</button>
    </div>

    <div v-if="notifications.length === 0" class="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100">
      <div class="text-4xl mb-3">🔔</div>
      <p>暂无通知</p>
    </div>
    <div v-else class="space-y-3">
      <div v-for="n in notifications" :key="n.id" class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-medium text-gray-800">{{ n.title }}</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">{{ n.type }}</span>
            </div>
            <p class="text-sm text-gray-600">{{ n.content || '' }}</p>
            <p class="text-xs text-gray-400 mt-2">{{ new Date(n.createdAt).toLocaleString('zh-CN') }}</p>
          </div>
          <span :class="`text-xs px-2 py-0.5 rounded-full shrink-0 ${n.isRead ? 'bg-gray-100 text-gray-400' : 'bg-[#1677ff] text-white'}`">
            {{ n.isRead ? '已读' : '未读' }}
          </span>
        </div>
      </div>
    </div>

    <NModal v-model:show="showCreate" title="发送通知" preset="card" style="width:500px">
      <NForm :model="form" label-placement="top">
        <NFormItem label="通知类型" required>
          <NSelect v-model:value="form.type" :options="typeOptions" />
        </NFormItem>
        <NFormItem label="标题" required>
          <NInput v-model:value="form.title" placeholder="通知标题" />
        </NFormItem>
        <NFormItem label="英文标题">
          <NInput v-model:value="form.titleEn" placeholder="English Title" />
        </NFormItem>
        <NFormItem label="内容">
          <NInput v-model:value="form.content" type="textarea" rows="4" placeholder="通知内容" />
        </NFormItem>
      </NForm>
      <template #footer>
        <div class="flex justify-end gap-2">
          <NButton @click="showCreate = false">取消</NButton>
          <NButton type="primary" :loading="loading" @click="createNotif">发送</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>
