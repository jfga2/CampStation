import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para añadir el token JWT a cada petición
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

// Interceptor para manejar errores de autenticación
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

// ========== Auth ==========
export const login = (email, password) =>
  api.post('/auth/login', { email, password });

export const register = (data) =>
  api.post('/auth/register', data);

export const verifyEmail = (token) =>
  api.post('/auth/verify-email', null, { params: { token } });

export const resendVerification = (email) =>
  api.post('/auth/resend-verification', { email });

export const forgotPassword = (email) =>
  api.post('/auth/forgot-password', { email });

export const resetPassword = (token, password) =>
  api.post('/auth/reset-password', { token, password });

// ========== Public Campings ==========
// Catálogo paginado y filtrado. `params` admite: q, province, city, type,
// category, minPrice, maxPrice, services (lista separada por comas), page, size, sort.
export const getCampings = (params = {}) =>
  api.get('/public/campings', { params });

export const getCampingDetail = (id) =>
  api.get(`/public/campings/${id}`);

export const getCampingActivities = (campingId) =>
  api.get(`/public/campings/${campingId}/activities`);

// ========== Camper Profile ==========
export const getProfile = () =>
  api.get('/camper/profile');

export const updateProfile = (data) =>
  api.put('/camper/profile', data);

// ========== Camper Stays ==========
export const getMyStays = () =>
  api.get('/camper/stays');

export const getStayDetail = (id) =>
  api.get(`/camper/stays/${id}`);

export const createStay = (data) =>
  api.post('/camper/stays', data);

export const cancelStay = (id) =>
  api.delete(`/camper/stays/${id}`);

// ========== Camper Activities ==========
export const getMyActivities = () =>
  api.get('/camper/activities');

export const registerForActivity = (data) =>
  api.post('/camper/activities/register', data);

export const cancelActivityRegistration = (activityId) =>
  api.delete(`/camper/activities/${activityId}`);

// ========== Camper Notifications ==========
export const getMyNotifications = () =>
  api.get('/camper/notifications');

export const markNotificationRead = (id) =>
  api.put(`/camper/notifications/${id}/read`);

export const getUnreadNotificationCount = () =>
  api.get('/camper/notifications/unread-count');

// ========== Camper Notification Preferences ==========
export const getNotificationPreferences = () =>
  api.get('/camper/notification-preferences');

export const updateNotificationPreference = (campingId, pushEnabled) =>
  api.put(`/camper/notification-preferences/${campingId}`, { pushEnabled });

// ========== Camper Push Devices ==========
export const getPushDevices = () =>
  api.get('/camper/push-devices');

export const registerPushDevice = (deviceToken, platform = 'WEB') =>
  api.post('/camper/push-devices', { deviceToken, platform });

export const removePushDevice = (id) =>
  api.delete(`/camper/push-devices/${id}`);

// ========== Camper Service Reservations ==========
export const getMyReservations = () =>
  api.get('/camper/reservations');

export const createServiceReservation = (data) =>
  api.post('/camper/reservations', data);

export const cancelServiceReservation = (id) =>
  api.delete(`/camper/reservations/${id}`);

// ========== Manager: Campings ==========
export const getManagerCampings = () =>
  api.get('/manager/campings');

export const getManagerCamping = (campingId) =>
  api.get(`/manager/campings/${campingId}`);

export const createCamping = (data) =>
  api.post('/manager/campings', data);

export const updateCamping = (campingId, data) =>
  api.put(`/manager/campings/${campingId}`, data);

// ========== Manager: Service catalog & camping services ==========
export const getServiceCatalog = () =>
  api.get('/manager/service-catalog');

export const getManagerServices = (campingId) =>
  api.get(`/manager/campings/${campingId}/services`);

export const addCampingService = (campingId, data) =>
  api.post(`/manager/campings/${campingId}/services`, data);

export const updateCampingService = (campingId, serviceId, data) =>
  api.put(`/manager/campings/${campingId}/services/${serviceId}`, data);

export const deleteCampingService = (campingId, serviceId) =>
  api.delete(`/manager/campings/${campingId}/services/${serviceId}`);

// ========== Manager: Activities ==========
export const getManagerActivities = (campingId) =>
  api.get(`/manager/campings/${campingId}/activities`);

export const createActivity = (campingId, data) =>
  api.post(`/manager/campings/${campingId}/activities`, data);

export const updateActivity = (campingId, activityId, data) =>
  api.put(`/manager/campings/${campingId}/activities/${activityId}`, data);

export const cancelActivity = (campingId, activityId) =>
  api.delete(`/manager/campings/${campingId}/activities/${activityId}`);

// ========== Manager: Notifications ==========
export const getManagerNotifications = (campingId) =>
  api.get(`/manager/campings/${campingId}/notifications`);

export const createNotification = (campingId, data) =>
  api.post(`/manager/campings/${campingId}/notifications`, data);

// ========== Manager: Camping media (imágenes) ==========
export const getCampingMedia = (campingId) =>
  api.get(`/manager/campings/${campingId}/media`);

export const uploadCampingMedia = (campingId, file, { title, mediaType } = {}) => {
  const formData = new FormData();
  formData.append('file', file);
  if (title) formData.append('title', title);
  if (mediaType) formData.append('mediaType', mediaType);
  return api.post(`/manager/campings/${campingId}/media`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const deleteCampingMedia = (campingId, mediaId) =>
  api.delete(`/manager/campings/${campingId}/media/${mediaId}`);

// ========== Manager: Service reservations ==========
export const getManagerReservations = (campingId, params = {}) =>
  api.get(`/manager/campings/${campingId}/reservations`, { params });

export const confirmReservation = (reservationId) =>
  api.put(`/manager/reservations/${reservationId}/confirm`);

export const rejectReservation = (reservationId) =>
  api.put(`/manager/reservations/${reservationId}/reject`);

// ========== Manager: Stays ==========
export const getManagerStays = (campingId, params = {}) =>
  api.get(`/manager/campings/${campingId}/stays`, { params });

// ========== Admin: Stats ==========
export const getAdminStats = () =>
  api.get('/admin/stats');

// ========== Admin: Users ==========
export const getAdminUsers = (params = {}) =>
  api.get('/admin/users', { params });

export const blockUser = (userId) =>
  api.put(`/admin/users/${userId}/block`);

export const unblockUser = (userId) =>
  api.put(`/admin/users/${userId}/unblock`);

export const changeUserRole = (userId, role) =>
  api.put(`/admin/users/${userId}/role`, { role });

// ========== Admin: Campings (moderation) ==========
export const getAdminCampings = (params = {}) =>
  api.get('/admin/campings', { params });

export const activateCamping = (campingId) =>
  api.put(`/admin/campings/${campingId}/activate`);

export const deactivateCamping = (campingId) =>
  api.put(`/admin/campings/${campingId}/deactivate`);

// ========== Admin: Service catalog ==========
export const getAdminServiceCatalog = () =>
  api.get('/admin/service-catalog');

export const createCatalogService = (data) =>
  api.post('/admin/service-catalog', data);

export const updateCatalogService = (serviceId, data) =>
  api.put(`/admin/service-catalog/${serviceId}`, data);

export const activateCatalogService = (serviceId) =>
  api.put(`/admin/service-catalog/${serviceId}/activate`);

export const deactivateCatalogService = (serviceId) =>
  api.put(`/admin/service-catalog/${serviceId}/deactivate`);

export default api;

