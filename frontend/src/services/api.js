import axios from 'axios';

// Base URL for Spring Boot backend
const API_BASE_URL = 'http://localhost:8085/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor: attach JWT token automatically ──────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 (token expired) ────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ═══════════════════════════════════════════════════════════════
//  AUTH API
// ═══════════════════════════════════════════════════════════════
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

// ═══════════════════════════════════════════════════════════════
//  USER API (own profile & notifications)
// ═══════════════════════════════════════════════════════════════
export const userAPI = {
  getMyProfile: () => api.get('/users/me'),
  updateMyProfile: (data) => api.put('/users/me', data),
  getMyNotifications: () => api.get('/users/me/notifications'),
  getUnreadCount: () => api.get('/users/me/notifications/unread-count'),
  markAsRead: (id) => api.put(`/users/me/notifications/${id}/read`),
  markAllAsRead: () => api.put('/users/me/notifications/read-all'),
  getMyFines: () => api.get('/fines/me'),
};

// ═══════════════════════════════════════════════════════════════
//  ADMIN API (full user CRUD + notifications)
// ═══════════════════════════════════════════════════════════════
export const adminAPI = {
  // User CRUD
  getAllUsers: () => api.get('/admin/users'),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  createUser: (userData) => api.post('/admin/users', userData),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),

  // Dashboard stats
  getStats: () => api.get('/admin/stats'),

  // Notifications
  sendNotification: (data) => api.post('/admin/notifications/send', data),
  broadcastNotification: (data) => api.post('/admin/notifications/broadcast', data),
};

// ═══════════════════════════════════════════════════════════════
//  FINE API
// ═══════════════════════════════════════════════════════════════
export const fineAPI = {
  returnBook: (isbn) => api.post('/fines/admin/return', { isbn }),
  updateFineDecision: (fineId, action) => api.put(`/fines/admin/${fineId}/decision`, { action }),
  createDamageFine: (data) => api.post('/fines/admin/damage', data),
  searchFinesByEmail: (email) => api.get(`/fines/admin/search?email=${encodeURIComponent(email)}`),
};

export default api;
