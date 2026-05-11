// utils/api.js - Axios instance with auth token injection
import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  timeout: 15000
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('aashray_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('aashray_token');
      localStorage.removeItem('aashray_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);

// Properties
export const getProperties = (params) => API.get('/properties', { params });
export const getFeaturedProperties = () => API.get('/properties/featured');
export const getPropertyById = (id) => API.get(`/properties/${id}`);
export const getPlatformStats = () => API.get('/properties/stats');
export const createProperty = (data) => API.post('/properties', data);
export const updateProperty = (id, data) => API.put(`/properties/${id}`, data);
export const deleteProperty = (id) => API.delete(`/properties/${id}`);
export const getOwnerProperties = () => API.get('/properties/my');
export const saveProperty = (id) => API.put(`/properties/${id}/save`);
export const getRecommendations = (params) => API.get('/properties/recommend', { params });

// Bookings
export const getUserBookings = () => API.get('/bookings/my');
export const getOwnerBookings = () => API.get('/bookings/owner');
export const getBookingById = (id) => API.get(`/bookings/${id}`);

// Payments
export const createOrder = (data) => API.post('/payments/create-order', data);
export const verifyPayment = (data) => API.post('/payments/verify', data);
export const refundPayment = (bookingId) => API.post(`/payments/refund/${bookingId}`);

// Reviews
export const getPropertyReviews = (propertyId) => API.get(`/reviews/${propertyId}`);
export const createReview = (data) => API.post('/reviews', data);

// Admin
export const getAdminStats = () => API.get('/admin/stats');
export const getPendingProperties = () => API.get('/admin/properties/pending');
export const getAllAdminProperties = (params) => API.get('/admin/properties', { params });
export const updatePropertyStatus = (id, data) => API.put(`/admin/properties/${id}/status`, data);
export const deletePropertyAdmin = (id) => API.delete(`/admin/properties/${id}`);
export const getAllUsers = (params) => API.get('/admin/users', { params });
export const deleteAdminUser = (id) => API.delete(`/admin/users/${id}`);
export const changeUserRole = (id, role) => API.put(`/admin/users/${id}/role`, { role });
export const getAllAdminBookings = (params) => API.get('/admin/bookings', { params });
export const getAllAdminReviews = (params) => API.get('/admin/reviews', { params });
export const deleteAdminReview = (id) => API.delete(`/admin/reviews/${id}`);
export const exportAdminData = (type) => API.get(`/admin/export/${type}`, { responseType: 'blob' });

// Chatbot
export const sendChatMessage = (message, lang = 'en') => API.post('/chatbot/message', { message, lang });

// Rent Trend
export const getRentTrend = (params) => API.get('/rent-trend', { params });

// Similar to Me + Search History
export const getSimilarToMe = () => API.get('/similar-to-me');
export const saveSearchHistory = (query) => API.post('/search-history', { query });

export default API;
