import axios from 'axios';
import { STORAGE_KEYS } from '@/lib/constants';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
  timeout: 15000,
});

let isRefreshing = false;
let failedQueue = [];

function processQueue(error, token = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
}

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/refresh')) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

    try {
      const { data } = await axios.post(
        `${API_URL}/auth/refresh`,
        { refreshToken },
        { withCredentials: true }
      );

      const payload = data?.data ?? data;
      const newAccess = payload.accessToken;
      const newRefresh = payload.refreshToken;

      if (newAccess) localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newAccess);
      if (newRefresh) localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefresh);

      processQueue(null, newAccess);
      originalRequest.headers.Authorization = `Bearer ${newAccess}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      window.dispatchEvent(new CustomEvent('auth:logout'));
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export function unwrapResponse(response) {
  const body = response?.data;
  if (body && typeof body.success === 'boolean') {
    return {
      data: body.data,
      message: body.message,
      pagination: body.pagination,
    };
  }
  return { data: body, message: '', pagination: undefined };
}

export async function apiGet(url, config = {}) {
  const res = await apiClient.get(url, config);
  return unwrapResponse(res);
}

export async function apiPost(url, data, config = {}) {
  const res = await apiClient.post(url, data, config);
  return unwrapResponse(res);
}

export async function apiPatch(url, data, config = {}) {
  const res = await apiClient.patch(url, data, config);
  return unwrapResponse(res);
}

export async function apiPut(url, data, config = {}) {
  const res = await apiClient.put(url, data, config);
  return unwrapResponse(res);
}

export async function apiDelete(url, config = {}) {
  const res = await apiClient.delete(url, config);
  return unwrapResponse(res);
}

export async function apiGetBlob(url, config = {}) {
  const res = await apiClient.get(url, { ...config, responseType: 'blob' });
  return res.data;
}
