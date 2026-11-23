import { api } from './apiClient'

export const learningApi = {
  progress: (courseId) => api.get(`/api/learning/courses/${courseId}/progress`),
  completeLesson: (lessonId) => api.put(`/api/learning/lessons/${lessonId}/complete`, {}),
  wishlist: () => api.get('/api/wishlist'),
  addWishlist: (courseId) => api.post(`/api/wishlist/${courseId}`),
  removeWishlist: (courseId) => api.del(`/api/wishlist/${courseId}`),
  reviews: (courseId) => api.get(`/api/courses/${courseId}/reviews`),
  featuredReviews: () => api.get('/api/reviews/featured'),
  submitReview: (courseId, payload) => api.post(`/api/courses/${courseId}/reviews`, payload),
  adminReviews: () => api.get('/api/admin/reviews'),
  moderateReview: (id, visibility) => api.patch(`/api/admin/reviews/${id}/visibility`, { visibility }),
}
