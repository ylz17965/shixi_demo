import { io, Socket } from 'socket.io-client'
import { ref } from 'vue'

const socket = ref<Socket | null>(null)

export function useSocket() {
  function connect(token: string) {
    if (socket.value?.connected) return
    socket.value = io('/', {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    })
  }

  function joinConsultation(consultationId: number) {
    socket.value?.emit('join-consultation', { consultationId })
  }

  function leaveConsultation(consultationId: number) {
    socket.value?.emit('leave-consultation', { consultationId })
  }

  function sendMessage(consultationId: number, content: string, type = 'text', fileUrl?: string) {
    socket.value?.emit('send-message', { consultationId, content, type, fileUrl })
  }

  function onNewMessage(callback: (msg: any) => void) {
    socket.value?.on('new-message', callback)
    return () => { socket.value?.off('new-message', callback) }
  }

  function onStatusChanged(callback: (data: any) => void) {
    socket.value?.on('status-changed', callback)
    return () => { socket.value?.off('status-changed', callback) }
  }

  function disconnect() {
    socket.value?.disconnect()
    socket.value = null
  }

  return {
    socket, connect, disconnect, joinConsultation, leaveConsultation,
    sendMessage, onNewMessage, onStatusChanged,
  }
}
