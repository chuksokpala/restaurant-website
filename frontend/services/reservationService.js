import api from '@/lib/axios';

export const reservationService = {
  create: (data) => api.post('/reservations', data),
  getMy: () => api.get('/reservations/my'),
  getAll: (params) => api.get('/reservations', { params }),
  updateStatus: (id, status) => api.patch(`/reservations/${id}/status`, { status }),
  getStats: () => api.get('/reservations/stats'),
};
