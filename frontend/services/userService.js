import api from '@/lib/axios';

export const userService = {
  getCustomers: (params) => api.get('/users/customers', { params }),
  updateProfile: (data) => api.patch('/users/profile', data),
  getFavourites: () => api.get('/users/favourites'),
  toggleFavourite: (menuId) => api.post(`/users/favourites/${menuId}`),
  getAddresses: () => api.get('/users/addresses'),
  addAddress: (data) => api.post('/users/addresses', data),
  deleteAddress: (addressId) => api.delete(`/users/addresses/${addressId}`),
};
