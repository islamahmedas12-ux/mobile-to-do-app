import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiResponse } from '../types';

// Base API configuration
const BASE_URL = __DEV__
  ? 'http://localhost:3000/api'
  : 'https://your-production-api.com/api';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('auth-token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('Failed to get auth token:', error);
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config;

    // Handle 401 (Unauthorized) - token might be expired
    if (error.response?.status === 401 && originalRequest) {
      try {
        // Clear stored token
        await AsyncStorage.removeItem('auth-token');

        // Redirect to login (handled by auth store)
        console.warn('Authentication failed, redirecting to login');

        return Promise.reject(error);
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        return Promise.reject(error);
      }
    }

    // Handle network errors
    if (!error.response) {
      return Promise.reject({
        ...error,
        message: 'فشل في الاتصال بالخادم. تحقق من اتصالك بالإنترنت.',
      });
    }

    // Handle other HTTP errors
    const status = error.response.status;
    let message = 'حدث خطأ غير متوقع';

    switch (status) {
      case 400:
        message = 'بيانات غير صحيحة';
        break;
      case 403:
        message = 'ليس لديك صلاحية للوصول';
        break;
      case 404:
        message = 'المورد المطلوب غير موجود';
        break;
      case 429:
        message = 'تم تجاوز الحد المسموح من الطلبات. حاول لاحقاً';
        break;
      case 500:
        message = 'خطأ في الخادم الداخلي';
        break;
      case 502:
      case 503:
      case 504:
        message = 'الخادم غير متاح حالياً. حاول لاحقاً';
        break;
    }

    return Promise.reject({
      ...error,
      response: {
        ...error.response,
        data: {
          ...error.response.data,
          message: error.response.data?.message || message,
        },
      },
    });
  }
);

// Generic API functions
export const apiRequest = {
  get: <T>(url: string): Promise<AxiosResponse<ApiResponse<T>>> =>
    apiClient.get(url),

  post: <T>(url: string, data?: any): Promise<AxiosResponse<ApiResponse<T>>> =>
    apiClient.post(url, data),

  put: <T>(url: string, data?: any): Promise<AxiosResponse<ApiResponse<T>>> =>
    apiClient.put(url, data),

  patch: <T>(url: string, data?: any): Promise<AxiosResponse<ApiResponse<T>>> =>
    apiClient.patch(url, data),

  delete: <T>(url: string): Promise<AxiosResponse<ApiResponse<T>>> =>
    apiClient.delete(url),
};

export default apiClient;