import api from '@/lib/axios';

export const menuService = {
  getAll: (params) => api.get('/menu', { params }),
  getById: (id) => api.get(`/menu/${id}`),
  search: (q, params) => api.get('/menu/search', { params: { q, ...params } }),
  getByCategory: (category, params) => api.get(`/menu/category/${category}`, { params }),
  getFeatured: () => api.get('/menu/featured'),
  getBestSellers: () => api.get('/menu/bestsellers'),
  create: (formData) => api.post('/menu', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/menu/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/menu/${id}`),
  toggleAvailability: (id, value) => api.patch(`/menu/availability/${id}`, { value }),
  updateStock: (id, stockQuantity) => api.patch(`/menu/stock/${id}`, { stockQuantity }),
  toggleFeatured: (id, value) => api.patch(`/menu/featured/${id}`, { value }),
  toggleBestSeller: (id, value) => api.patch(`/menu/bestseller/${id}`, { value }),
  getInventory: () => api.get('/menu/admin/inventory'),
};
