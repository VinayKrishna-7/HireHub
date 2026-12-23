import axios from 'axios';
import { handleOfflineRequest } from './offlineStore';

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api')
    .trim()
    .replace(/\/+$/, '');
  if (raw.startsWith('/')) return raw;
  const withProtocol =
    raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
  return withProtocol.endsWith('/api') ? withProtocol : `${withProtocol}/api`;
}

const API_BASE_URL = resolveApiBaseUrl();
const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

function isLocalFallbackActive() {
  return isLocalHost && sessionStorage.getItem('hirehub_local_fallback') === 'true';
}

function enableLocalFallback() {
  sessionStorage.setItem('hirehub_local_fallback', 'true');
}

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: isLocalHost ? 3000 : 60000,
  headers: {
    'Content-Type': 'application/json'
  }
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hirehub_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (isLocalFallbackActive()) {
      config.adapter = (cfg) => handleOfflineRequest(cfg);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isLocalHost && !error.response && error.config && !error.config._retriedFallback) {
      error.config._retriedFallback = true;
      enableLocalFallback();
      return handleOfflineRequest(error.config);
    }

    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('hirehub_token');
      localStorage.removeItem('hirehub_user');
      window.dispatchEvent(new Event('hirehub:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (data?.validationErrors) {
    return Object.entries(data.validationErrors)
      .map(([field, msg]) => `${field}: ${msg}`)
      .join(' | ');
  }
  return data?.message || err?.message || fallback;
}

export default axiosClient;
