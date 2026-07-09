import api from '@/lib/axios';

export const galleryService = {
  getPublic: (params) => api.get('/gallery', { params }),
  getById: (id) => api.get(`/gallery/${id}`),
  getAdminAll: (params) => api.get('/gallery/admin/all', { params }),
  create: (formData) =>
    api.post('/gallery', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/gallery/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (id) => api.delete(`/gallery/${id}`),
  toggleVisibility: (id, value) => api.patch(`/gallery/visibility/${id}`, { value }),
  reorder: (orderedIds) => api.patch('/gallery/reorder', { orderedIds }),
  bulkDelete: (ids) => api.post('/gallery/bulk/delete', { ids }),
  bulkVisibility: (ids, isVisible) =>
    api.post('/gallery/bulk/visibility', { ids, isVisible }),
};
