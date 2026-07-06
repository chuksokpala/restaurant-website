import api from '@/lib/axios';

export const reviewService = {
  create: (data) => api.post('/reviews', data),
  getByMenu: (menuId, params) => api.get(`/reviews/${menuId}`, { params }),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
  getAll: (params) => api.get('/reviews/admin/all', { params }),
};
