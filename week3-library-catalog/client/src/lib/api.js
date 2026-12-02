import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

const api = axios.create({
  baseURL,
  headers: { Accept: 'application/json' },
  timeout: 10000,
});

export default api;
