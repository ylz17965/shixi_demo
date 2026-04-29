<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { departmentApi, type Department } from '@/api/departments'
import { NModal, NButton, NForm, NFormItem, NInput, NSwitch, useMessage } from 'naive-ui'

const message = useMessage()
const departments = ref<Department[]>([])
const showEdit = ref(false)
const loading = ref(false)
const editing = ref<Partial<Department>>({})
const isNew = ref(false)

onMounted(async () => {
  try { departments.value = await departmentApi.list() } catch {}
})

function openCreate() {
  isNew.value = true
  editing.value = { name: '', nameEn: '', description: '', descriptionEn: '', iconUrl: '', isActive: true }
  showEdit.value = true
}

function openEdit(dept: Department) {
  isNew.value = false
  editing.value = { ...dept }
  showEdit.value = true
}

async function save() {
  if (!editing.value.name) { message.warning('请输入科室名称'); return }
  loading.value = true
  try {
    if (isNew.value) {
      await departmentApi.create(editing.value as any)
      message.success('已创建')
    } else if (editing.value.id) {
      await departmentApi.update(editing.value.id, editing.value)
      message.success('已更新')
    }
    showEdit.value = false
    departments.value = await departmentApi.list()
  } catch (e: any) { message.error(e.message) }
  finally { loading.value = false }
}

async function removeDept(id: number) {
  try {
    await departmentApi.remove(id)
    message.success('已删除')
    departments.value = await departmentApi.list()
  } catch (e: any) { message.error(e.message) }
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-800">科室管理</h1>
      <button class="bg-[#1677ff] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#4096ff]" @click="openCreate">添加科室</button>
    </div>

    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-gray-50 text-gray-500">
            <th class="text-left px-4 py-3">ID</th>
            <th class="text-left px-4 py-3">名称</th>
            <th class="text-left px-4 py-3">英文名</th>
            <th class="text-left px-4 py-3">描述</th>
            <th class="text-left px-4 py-3">状态</th>
            <th class="text-right px-4 py-3">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="dept in departments" :key="dept.id" class="border-t border-gray-50 hover:bg-gray-50">
            <td class="px-4 py-3 text-gray-400">{{ dept.id }}</td>
            <td class="px-4 py-3 font-medium">{{ dept.name }}</td>
            <td class="px-4 py-3 text-gray-600">{{ dept.nameEn }}</td>
            <td class="px-4 py-3 text-gray-500 max-w-xs truncate">{{ dept.description || '-' }}</td>
            <td class="px-4 py-3">
              <span :class="`text-xs px-2 py-0.5 rounded-full ${dept.isActive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`">
                {{ dept.isActive ? '启用' : '停用' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right space-x-2">
              <button class="text-xs text-[#1677ff] hover:underline" @click="openEdit(dept)">编辑</button>
              <button class="text-xs text-red-500 hover:underline" @click="removeDept(dept.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <NModal v-model:show="showEdit" :title="isNew ? '添加科室' : '编辑科室'" preset="card" style="width:500px">
      <NForm :model="editing" label-placement="top">
        <NFormItem label="科室名称" required>
          <NInput v-model:value="editing.name" placeholder="科室名称" />
        </NFormItem>
        <NFormItem label="英文名称">
          <NInput v-model:value="editing.nameEn" placeholder="English Name" />
        </NFormItem>
        <NFormItem label="描述">
          <NInput v-model:value="editing.description" type="textarea" rows="2" placeholder="科室描述" />
        </NFormItem>
        <NFormItem label="英文描述">
          <NInput v-model:value="editing.descriptionEn" type="textarea" rows="2" placeholder="English Description" />
        </NFormItem>
        <NFormItem label="图标">
          <NInput v-model:value="editing.iconUrl" placeholder="图标URL" />
        </NFormItem>
        <NFormItem label="启用">
          <NSwitch v-model:value="editing.isActive" />
        </NFormItem>
      </NForm>
      <template #footer>
        <div class="flex justify-end gap-2">
          <NButton @click="showEdit = false">取消</NButton>
          <NButton type="primary" :loading="loading" @click="save">{{ isNew ? '创建' : '保存' }}</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>
