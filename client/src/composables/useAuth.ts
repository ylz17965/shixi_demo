import { useAuthStore } from '@/pinia/auth.store'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

export function useAuth() {
  const store = useAuthStore()
  const router = useRouter()

  const isLoggedIn = computed(() => store.isLoggedIn)
  const user = computed(() => store.user)
  const role = computed(() => store.role)

  async function login(data: { email: string; password: string }) {
    await store.login(data)
    const redirect: Record<string, string> = { patient: '/patient', doctor: '/doctor', admin: '/admin' }
    router.push(redirect[store.role] || '/')
  }

  async function register(data: { name: string; email: string; password: string; phone?: string; role?: string }) {
    await store.register(data)
    const redirect: Record<string, string> = { patient: '/patient', doctor: '/doctor', admin: '/admin' }
    router.push(redirect[store.role] || '/')
  }

  function logout() {
    store.logout()
    router.push('/login')
  }

  return { isLoggedIn, user, role, login, register, logout }
}
