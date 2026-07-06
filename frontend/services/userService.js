import api from '@/lib/axios';

export const userService = {
  getCustomers: (params) => api.get('/users/customers', { params }),
};
