import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 20_000, // longer than the server's per-check timeout
});

export const listMonitors = () => api.get('/monitors').then((res) => res.data);
export const createMonitor = (payload) => api.post('/monitors', payload).then((res) => res.data);
export const deleteMonitor = (id) => api.delete(`/monitors/${id}`);
export const pingMonitor = (id) => api.post(`/monitors/${id}/ping`).then((res) => res.data);

export const getErrorMessage = (error) =>
  error.response?.data?.error ?? 'Could not reach the API. Is the server running?';
