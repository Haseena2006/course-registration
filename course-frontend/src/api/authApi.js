import { api } from './apiClient'

export const authApi = {
  registerStudent: (payload) => api.post('/api/auth/register/student', payload, { auth: false }),
  loginStudent: (payload) => api.post('/api/auth/student/login', payload, { auth: false }),
  loginStaff: (payload) => api.post('/api/auth/admin/login', payload, { auth: false }),
  me: () => api.get('/api/auth/me'),
  updateProfile: (payload) => api.put('/api/auth/me', payload),
}
