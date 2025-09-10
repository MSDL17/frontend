import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api', // La URL de tu backend Django
});

// Interceptor para incluir el token en cada petición
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().access;
    if (token) {
      config.headers['Authorization'] = 'Bearer ' + token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de token expirado (opcional pero recomendado)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = useAuthStore.getState().refresh;
        const response = await axios.post('http://localhost:8000/api/auth/token/refresh/', {
          refresh: refreshToken,
        });
        const { access } = response.data;
        useAuthStore.getState().setAccess(access);
        originalRequest.headers['Authorization'] = 'Bearer ' + access;
        return axios(originalRequest);
      } catch (refreshError) {
        // Si el refresh token también falla, desloguear al usuario
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);


export default api;