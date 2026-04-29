import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi, type LoginDto, type RegisterDto } from '@/api/auth'

export interface AccountInfo {
  token: string
  user: { id: number; name: string; email: string; role: string }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref<any>(loadUser())
  const accounts = ref<AccountInfo[]>(loadAccounts())

  function loadUser() {
    try { return JSON.parse(localStorage.getItem('user') || 'null') } catch { return null }
  }

  function loadAccounts(): AccountInfo[] {
    try { return JSON.parse(localStorage.getItem('accounts') || '[]') } catch { return [] }
  }

  function saveAccounts() {
    localStorage.setItem('accounts', JSON.stringify(accounts.value))
  }

  function saveCurrent() {
    localStorage.setItem('token', token.value)
    localStorage.setItem('user', JSON.stringify(user.value))
  }

  function upsertAccount(info: AccountInfo) {
    const idx = accounts.value.findIndex(a => a.user.id === info.user.id)
    if (idx >= 0) accounts.value[idx] = info
    else accounts.value.push(info)
    saveAccounts()
  }

  const isLoggedIn = computed(() => !!token.value)
  const role = computed(() => user.value?.role || '')

  async function login(data: LoginDto) {
    const res = await authApi.login(data)
    token.value = res.token
    user.value = res.user
    saveCurrent()
    upsertAccount({ token: res.token, user: res.user })
  }

  async function register(data: RegisterDto) {
    const res = await authApi.register(data)
    token.value = res.token
    user.value = res.user
    saveCurrent()
    upsertAccount({ token: res.token, user: res.user })
  }

  function switchAccount(info: AccountInfo) {
    token.value = info.token
    user.value = info.user
    saveCurrent()
  }

  function removeAccount(id: number) {
    accounts.value = accounts.value.filter(a => a.user.id !== id)
    saveAccounts()
    if (user.value?.id === id) logout()
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, accounts, isLoggedIn, role, login, register, switchAccount, removeAccount, logout }
})
