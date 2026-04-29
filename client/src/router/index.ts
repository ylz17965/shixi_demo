import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Home', component: () => import('@/views/public/Home.vue') },
    { path: '/login', name: 'Login', component: () => import('@/views/public/Login.vue'), meta: { guest: true } },
    { path: '/register', name: 'Register', component: () => import('@/views/public/Register.vue'), meta: { guest: true } },
    { path: '/departments', name: 'Departments', component: () => import('@/views/public/Departments.vue') },
    { path: '/doctors', name: 'Doctors', component: () => import('@/views/public/Doctors.vue') },
    { path: '/doctors/:id', name: 'DoctorDetail', component: () => import('@/views/public/DoctorDetail.vue') },
    {
      path: '/patient',
      component: () => import('@/components/layout/AppLayout.vue'),
      meta: { role: 'patient' },
      children: [
        { path: '', name: 'PatientDashboard', component: () => import('@/views/patient/Dashboard.vue') },
        { path: 'book', name: 'BookAppointment', component: () => import('@/views/patient/BookAppointment.vue') },
        { path: 'appointments', name: 'MyAppointments', component: () => import('@/views/patient/MyAppointments.vue') },
        { path: 'consultation/:appointmentId', name: 'PatientConsultation', component: () => import('@/views/patient/Consultation.vue') },
        { path: 'records', name: 'MedicalRecords', component: () => import('@/views/patient/MedicalRecords.vue') },
        { path: 'prescriptions', name: 'MyPrescriptions', component: () => import('@/views/patient/Prescriptions.vue') },
        { path: 'profile', name: 'PatientProfile', component: () => import('@/views/patient/Profile.vue') },
      ],
    },
    {
      path: '/doctor',
      component: () => import('@/components/layout/AppLayout.vue'),
      meta: { role: 'doctor' },
      children: [
        { path: '', name: 'DoctorDashboard', component: () => import('@/views/doctor/Dashboard.vue') },
        { path: 'schedules', name: 'DoctorSchedules', component: () => import('@/views/doctor/Schedules.vue') },
        { path: 'appointments', name: 'DoctorAppointments', component: () => import('@/views/doctor/Appointments.vue') },
        { path: 'consultation/:appointmentId', name: 'DoctorConsultation', component: () => import('@/views/doctor/Consultation.vue') },
        { path: 'records/:patientId?', name: 'DoctorRecords', component: () => import('@/views/doctor/MedicalRecords.vue') },
        { path: 'prescriptions/:patientId?', name: 'DoctorPrescriptions', component: () => import('@/views/doctor/Prescriptions.vue') },
        { path: 'profile', name: 'DoctorProfile', component: () => import('@/views/doctor/Profile.vue') },
      ],
    },
    {
      path: '/admin',
      component: () => import('@/components/layout/AppLayout.vue'),
      meta: { role: 'admin' },
      children: [
        { path: '', name: 'AdminDashboard', component: () => import('@/views/admin/Dashboard.vue') },
        { path: 'users', name: 'AdminUsers', component: () => import('@/views/admin/Users.vue') },
        { path: 'departments', name: 'AdminDepartments', component: () => import('@/views/admin/Departments.vue') },
        { path: 'appointments', name: 'AdminAppointments', component: () => import('@/views/admin/Appointments.vue') },
        { path: 'notifications', name: 'AdminNotifications', component: () => import('@/views/admin/Notifications.vue') },
      ],
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  let user: { role: string } | null = null
  try { user = userStr ? JSON.parse(userStr) : null } catch { }

  if (to.meta.guest && token) return next({ name: 'Home' })
  if (to.meta.role && (!token || user?.role !== to.meta.role)) {
    if (!token) return next({ name: 'Login' })
    return next({ name: 'Home' })
  }
  next()
})

export default router
