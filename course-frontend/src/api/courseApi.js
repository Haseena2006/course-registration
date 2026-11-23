import { api } from './apiClient'

export const courseApi = {
  listActive: () => api.get('/api/courses'),
  catalog: (filters = {}) => {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') params.set(key, value)
    })
    return api.get(`/api/courses/catalog?${params.toString()}`)
  },
  categories: () => api.get('/api/courses/categories'),
  listAll: () => api.get('/api/admin/courses'),
  stats: () => api.get('/api/admin/stats'),
  publicStats: () => api.get('/api/stats'),
  students: () => api.get('/api/admin/students'),
  get: (id) => api.get(`/api/courses/${id}`),
  curriculum: (id) => api.get(`/api/courses/${id}/curriculum`),
  create: (payload) => api.post('/api/courses', payload),
  update: (id, payload) => api.put(`/api/courses/${id}`, payload),
  setStatus: (id, status) => api.patch(`/api/courses/${id}/status`, { status }),
  remove: (id) => api.del(`/api/courses/${id}`),
  createModule: (courseId, payload) => api.post(`/api/admin/courses/${courseId}/modules`, payload),
  updateModule: (moduleId, payload) => api.put(`/api/admin/modules/${moduleId}`, payload),
  removeModule: (moduleId) => api.del(`/api/admin/modules/${moduleId}`),
  createLesson: (moduleId, payload) => api.post(`/api/admin/modules/${moduleId}/lessons`, payload),
  updateLesson: (lessonId, payload) => api.put(`/api/admin/lessons/${lessonId}`, payload),
  removeLesson: (lessonId) => api.del(`/api/admin/lessons/${lessonId}`),
}
