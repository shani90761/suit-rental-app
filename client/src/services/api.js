import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// SKU API
export const skuAPI = {
  getAll: (params) => api.get('/skus', { params }),
  getById: (id) => api.get(`/skus/${id}`),
  create: (data) => api.post('/skus', data),
  update: (id, data) => api.put(`/skus/${id}`, data),
  delete: (id) => api.delete(`/skus/${id}`),
};

// Units API
export const unitsAPI = {
  getAll: (params) => api.get('/units', { params }),
  getBySKU: (skuId) => api.get(`/units/by-sku/${skuId}`),
  getById: (id) => api.get(`/units/${id}`),
  getAvailable: (params) => api.get('/units/available', { params }),
  create: (data) => api.post('/units', data),
  update: (id, data) => api.put(`/units/${id}`, data),
  updateStatus: (id, data) => api.patch(`/units/${id}/status`, data),
  delete: (id) => api.delete(`/units/${id}`),
};

// Customers API
export const customersAPI = {
  getAll: (params) => api.get('/customers', { params }),
  getById: (id) => api.get(`/customers/${id}`),
  getRentals: (id) => api.get(`/customers/${id}/rentals`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

// Rentals API
export const rentalsAPI = {
  getAll: (params) => api.get('/rentals', { params }),
  getActive: () => api.get('/rentals/active'),
  getToday: () => api.get('/rentals/today'),
  getCalendar: (params) => api.get('/rentals/calendar', { params }),
  getById: (id) => api.get(`/rentals/${id}`),
  create: (data) => api.post('/rentals', data),
  markAsPaid: (id) => api.patch(`/rentals/${id}/pay`),
  returnItem: (id, data) => api.patch(`/rentals/${id}/return-item`, data),
  cancel: (id) => api.patch(`/rentals/${id}/cancel`),
  delete: (id) => api.delete(`/rentals/${id}`),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getToday: () => api.get('/dashboard/today'),
  getAlerts: () => api.get('/dashboard/alerts'),
};

export default api;
