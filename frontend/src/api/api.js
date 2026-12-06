import api from './client';

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const customerAuthApi = {
  register: (data) => api.post('/customer/register', data),
  login: (credentials) => api.post('/customer/login', credentials),
  profile: () => api.get('/customer/profile'),
  updateProfile: (data) => api.put('/customer/profile', data),
};

export const customerApi = {
  getDashboard: () => api.get('/customer/dashboard'),
  getTransactions: (params) => api.get('/customer/transactions', { params }),
  getTransactionDetail: (idOrInvoice) => api.get(`/customer/transactions/${idOrInvoice}`),
  checkout: (data) => api.post('/customer/checkout', data),
};

export const loyaltyApi = {
  getPublicTiers: () => api.get('/loyalty-tiers'),
  adminGetAll: () => api.get('/admin/loyalty-tiers'),
  adminCreate: (data) => api.post('/admin/loyalty-tiers', data),
  adminUpdate: (id, data) => api.put(`/admin/loyalty-tiers/${id}`, data),
  adminDelete: (id) => api.delete(`/admin/loyalty-tiers/${id}`),
};

export const menuApi = {
  getAll: (params) => api.get('/menus', { params }),
  getBySlugOrId: (idOrSlug) => api.get(`/menus/${idOrSlug}`),
  create: (data) =>
    api.post('/menus', data, data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined),
  update: (id, data) =>
    data instanceof FormData
      ? api.post(`/menus/${id}?_method=PUT`, data, { headers: { 'Content-Type': 'multipart/form-data' } })
      : api.put(`/menus/${id}`, data),
  delete: (id) => api.delete(`/menus/${id}`),
  toggleFavorite: (id) => api.patch(`/menus/${id}/favorite`),
};

export const categoryApi = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const tableApi = {
  getAll: () => api.get('/tables'),
  create: (data) => api.post('/tables', data),
  update: (id, data) => api.put(`/tables/${id}`, data),
  updateStatus: (id, status) => api.patch(`/tables/${id}/status`, { status }),
  delete: (id) => api.delete(`/tables/${id}`),
};

export const transactionApi = {
  getAll: (params) => api.get('/transactions', { params }),
  getById: (idOrInvoice) => api.get(`/transactions/${idOrInvoice}`),
  checkout: (data) => api.post('/transactions', data),
};

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
};

export const ingredientApi = {
  getAll: () => api.get('/ingredients'),
  create: (data) => api.post('/ingredients', data),
  update: (id, data) => api.put(`/ingredients/${id}`, data),
  delete: (id) => api.delete(`/ingredients/${id}`),
};

export const userApi = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

export const aiApi = {
  upsell: (menuIds) => api.post('/ai/upsell', { menu_ids: menuIds }),
  recommendMenu: (query) => api.post('/ai/recommend-menu', { query }),
};
