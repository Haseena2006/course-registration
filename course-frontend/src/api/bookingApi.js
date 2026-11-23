import { api } from './apiClient'

export const bookingApi = {
  enroll: (courseId) => api.post(`/api/bookings/${courseId}`),
  myBookings: () => api.get('/api/bookings/my-bookings'),
  cancel: (bookingId) => api.patch(`/api/bookings/${bookingId}/cancel`),
  adminList: () => api.get('/api/admin/bookings'),
  adminGet: (id) => api.get(`/api/admin/bookings/${id}`),
  adminSetStatus: (id, status) => api.patch(`/api/admin/bookings/${id}/status`, { status }),
}
