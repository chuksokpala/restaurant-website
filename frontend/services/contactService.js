import api from '@/lib/axios';

export const contactService = {
  submit: (data) => api.post('/contact', data),
  subscribe: (email) => api.post('/contact/newsletter', { email }),
  getAll: (params) => api.get('/contact', { params }),
};
