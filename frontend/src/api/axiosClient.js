import axios from 'axios';
import { handleOfflineRequest } from './offlineStore';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

function isLocalFallbackActive() {
  return sessionStorage.getItem('hirehub_local_fallback') === 'true';
}

function enableLocalFallback() {
  sessionStorage.setItem('hirehub_local_fallback', 'true');
}

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 2500,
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
    if (!error.response && error.config && !error.config._retriedFallback) {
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
