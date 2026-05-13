import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || '';
if (!import.meta.env.VITE_API_URL) { console.warn('[apiClient] VITE_API_URL chưa được cấu hình. Xem .env.example'); }

const apiClient = axios.create({
  baseURL: API_URL,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Tự động đính kèm token vào header
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('vana_user');
  window.location.href = '/auth'; // Redirect về trang đăng nhập
};

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      logout();
      return Promise.reject(new Error('Session expired. Please login again.'));
    }
    const errorMessage = error.response?.data?.message || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(errorMessage)); // Nếu lỗi khác thì throw Error với message
  }
);

export default apiClient;
