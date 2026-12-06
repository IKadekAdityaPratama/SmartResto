import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to attach Bearer token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('smartresto_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for handling 401 unauthenticated
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/logout')) {
      localStorage.removeItem('smartresto_token');
      localStorage.removeItem('smartresto_user');
      // If unauthorized and currently in protected path, redirect to appropriate login
      if (window.location.pathname.startsWith('/customer')) {
        window.location.href = '/customer/login';
      } else if (window.location.pathname.startsWith('/admin') || window.location.pathname.startsWith('/pos')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
