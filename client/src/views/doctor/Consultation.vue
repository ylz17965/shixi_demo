<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { consultationApi, type Consultation, type ChatMessage } from '@/api/consultations'
import { useAuthStore } from '@/pinia/auth.store'
import { useSocket } from '@/composables/useSocket'
import { NInput, NButton, NModal, useMessage } from 'naive-ui'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const message = useMessage()

const consultation = ref<Consultation | null>(null)
const messages = ref<ChatMessage[]>([])
const newMsg = ref('')
const sending = ref(false)
const showFinish = ref(false)

const { connect, joinConsultation, leaveConsultation, onNewMessage, onStatusChanged } = useSocket()
const chatContainer = ref<HTMLDivElement>()

function scrollToBottom() {
  nextTick(() => { chatContainer.value?.scrollTo({ top: chatContainer.value.scrollHeight, behavior: 'smooth' }) })
}

onMounted(async () => {
  const appointmentId = Number(route.params.appointmentId)
  try {
    consultation.value = await consultationApi.byAppointment(appointmentId)
  } catch {}
  if (!consultation.value) {
    try {
      consultation.value = await consultationApi.start(appointmentId, { type: 'chat' })
    } catch (e: any) {
      message.error('无法创建问诊: ' + (e.message || ''))
      return
    }
  }
  if (!consultation.value) return

  try {
    const msgsRes = await consultationApi.messages(consultation.value.id)
    messages.value = msgsRes.items
    scrollToBottom()
  } catch {}

  if (consultation.value.status === 'waiting') {
    await consultationApi.updateStatus(consultation.value.id, { status: 'in_progress' })
  }

  if (auth.token) connect(auth.token)
  joinConsultation(consultation.value.id)

  cleanupNewMsg = onNewMessage((msg: ChatMessage) => { messages.value.push(msg); scrollToBottom() })
  cleanupStatus = onStatusChanged((data: any) => { if (consultation.value) consultation.value.status = data.status })
})

let cleanupNewMsg: (() => void) | undefined
let cleanupStatus: (() => void) | undefined

onUnmounted(() => {
  cleanupNewMsg?.()
  cleanupStatus?.()
  if (consultation.value) leaveConsultation(consultation.value.id)
})

async function handleSend() {
  if (!newMsg.value.trim()) return
  sending.value = true
  try {
    const msg = await consultationApi.sendMessage(consultation.value!.id, { content: newMsg.value, type: 'text' })
    messages.value.push(msg)
    newMsg.value = ''
    scrollToBottom()
  } catch (e: any) { message.error(e.message) }
  finally { sending.value = false }
}

async function finishConsultation() {
  try {
    await consultationApi.updateStatus(consultation.value!.id, { status: 'completed' })
    if (consultation.value) consultation.value.status = 'completed'
    showFinish.value = false
    message.success('问诊已结束')
  } catch (e: any) { message.error(e.message) }
}

function isMine(msg: ChatMessage) { return msg.senderId === auth.user?.id }

const statusBadgeCls = computed(() => {
  if (consultation.value?.status === 'in_progress') return 'bg-green-50 text-green-600'
  if (consultation.value?.status === 'waiting') return 'bg-yellow-50 text-yellow-600'
  return 'bg-gray-100 text-gray-500'
})
const statusLabel = computed(() => {
  if (consultation.value?.status === 'in_progress') return '进行中'
  if (consultation.value?.status === 'waiting') return '等待中'
  return '已结束'
})
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center justify-between mb-4">
      <div>
        <h1 class="text-xl font-bold">在线问诊</h1>
        <div class="flex items-center gap-2">
          <p class="text-sm text-gray-500">问诊ID: {{ consultation?.id }}</p>
          <button v-if="consultation?.status === 'completed'" class="text-sm text-[#1677ff] hover:underline" @click="router.back()">← 返回</button>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span :class="`text-xs px-3 py-1 rounded-full ${statusBadgeCls}`">
          {{ statusLabel }}
        </span>
        <button v-if="consultation?.status === 'in_progress'" class="text-sm bg-red-500 text-white px-4 py-1.5 rounded-lg hover:bg-red-600" @click="showFinish = true">结束问诊</button>
      </div>
    </div>

    <div ref="chatContainer" class="flex-1 bg-white rounded-xl p-4 shadow-sm border border-gray-100 overflow-auto mb-4 max-h-[600px]">
      <div v-if="messages.length === 0" class="h-full flex items-center justify-center text-gray-400 text-sm">暂无消息</div>
      <div v-for="msg in messages" :key="msg.id" :class="`flex mb-3 ${isMine(msg) ? 'justify-end' : 'justify-start'}`">
        <div :class="`max-w-[75%] rounded-xl px-4 py-2.5 text-sm ${isMine(msg) ? 'bg-[#1677ff] text-white rounded-br-md' : 'bg-gray-100 text-gray-800 rounded-bl-md'}`">
          <p>{{ msg.content }}</p>
          <div :class="`text-xs mt-1 ${isMine(msg) ? 'text-white/60' : 'text-gray-400'}`">{{ new Date(msg.sentAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) }}</div>
        </div>
      </div>
    </div>

    <div v-if="consultation?.status === 'in_progress'" class="flex gap-2">
      <NInput v-model:value="newMsg" placeholder="输入消息..." size="large" @keyup.enter="handleSend" />
      <NButton type="primary" size="large" :loading="sending" @click="handleSend">发送</NButton>
    </div>

    <NModal v-model:show="showFinish" title="结束问诊" preset="card" style="width:400px">
      <p class="text-sm text-gray-600 mb-4">确定要结束本次问诊吗？结束后可填写病历和处方。</p>
      <template #footer>
        <div class="flex justify-end gap-2">
          <NButton @click="showFinish = false">取消</NButton>
          <NButton type="primary" @click="finishConsultation">确认结束</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>
