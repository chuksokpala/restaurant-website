import api from '@/lib/axios';

export const orderService = {
  create: (data) => api.post('/orders', data),
  getMyOrders: (params) => api.get('/orders/my-orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  cancel: (id, cancelReason) => api.patch(`/orders/cancel/${id}`, { cancelReason }),
  updateStatus: (id, orderStatus) => api.patch(`/orders/status/${id}`, { orderStatus }),
  verifyPayment: (reference) => api.get('/orders/verify-payment', { params: { reference } }),
  getAll: (params) => api.get('/orders/admin/all', { params }),
  getDashboardStats: () => api.get('/orders/dashboard/stats'),
};
