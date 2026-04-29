<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { userApi, type User } from '@/api/users'
import { NModal, NButton, useMessage } from 'naive-ui'

const message = useMessage()
const users = ref<User[]>([])
const total = ref(0)
const page = ref(1)
const showDelete = ref(false)
const deleteId = ref(0)

onMounted(async () => {
  try {
    const res = await userApi.list({ page: 1, limit: 50 })
    users.value = res.items; total.value = res.meta.total
  } catch {}
})

const roleMap: Record<string, string> = { patient: '患者', doctor: '医生', admin: '管理员' }

async function confirmDelete() {
  try {
    await userApi.remove(deleteId.value)
    message.success('已删除')
    showDelete.value = false
    users.value = users.value.filter(u => u.id !== deleteId.value)
  } catch (e: any) { message.error(e.message) }
}

function openDelete(id: number) { deleteId.value = id; showDelete.value = true }
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-800 mb-6">用户管理</h1>
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-gray-50 text-gray-500">
            <th class="text-left px-4 py-3">ID</th>
            <th class="text-left px-4 py-3">姓名</th>
            <th class="text-left px-4 py-3">邮箱</th>
            <th class="text-left px-4 py-3">角色</th>
            <th class="text-left px-4 py-3">状态</th>
            <th class="text-right px-4 py-3">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id" class="border-t border-gray-50 hover:bg-gray-50">
            <td class="px-4 py-3 text-gray-400">{{ u.id }}</td>
            <td class="px-4 py-3 font-medium">{{ u.name }}</td>
            <td class="px-4 py-3 text-gray-600">{{ u.email }}</td>
            <td class="px-4 py-3">
              <span :class="`text-xs px-2 py-0.5 rounded-full ${
                u.role === 'patient' ? 'bg-green-50 text-green-600' :
                u.role === 'doctor' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`">
                {{ roleMap[u.role] || u.role }}
              </span>
            </td>
            <td class="px-4 py-3">
              <span :class="`text-xs px-2 py-0.5 rounded-full ${u.isActive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`">
                {{ u.isActive ? '正常' : '禁用' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <button class="text-xs text-red-500 hover:underline" @click="openDelete(u.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <NModal v-model:show="showDelete" title="确认删除" preset="card" style="width:400px">
      <p class="text-sm text-gray-600">确定要删除该用户吗？此操作不可恢复。</p>
      <template #footer>
        <div class="flex justify-end gap-2">
          <NButton @click="showDelete = false">取消</NButton>
          <NButton type="error" @click="confirmDelete">确认删除</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>
