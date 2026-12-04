import axios from 'axios';
import { getAuthToken } from './auth.js';

const baseURL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

const api = axios.create({
  baseURL,
  headers: { Accept: 'application/json' },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
