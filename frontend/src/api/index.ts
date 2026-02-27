import axios from 'axios';
import type { Event, User } from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000, // 15s timeout for slow ngrok connections
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Required to bypass ngrok's free-tier browser warning interstitial,
  // which otherwise returns HTML instead of JSON for API calls.
  config.headers['ngrok-skip-browser-warning'] = '1';
  return config;
});

// Response interceptor: detect ngrok interstitial HTML returned instead of JSON
api.interceptors.response.use(
  (response) => {
    // If the server returned HTML when we expected JSON, ngrok's interstitial
    // leaked through. Retry once with the skip header (already set above).
    const ct = response.headers['content-type'] || '';
    if (ct.includes('text/html') && response.config.responseType !== 'blob') {
      return Promise.reject(new Error('Received ngrok interstitial page instead of API response. Please refresh.'));
    }
    return response;
  },
  (error) => {
    // Auto-retry once on network errors (common with ngrok tunnel restarts)
    const config = error.config;
    if (!config || config.__retried) return Promise.reject(error);
    if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK' || !error.response) {
      config.__retried = true;
      return new Promise((resolve) => setTimeout(resolve, 1000)).then(() => api(config));
    }
    return Promise.reject(error);
  },
);

export const authAPI = {
  register: (email: string, password: string) =>
    api.post<{ token: string; user: User }>('/auth/register', { email, password }),
  login: (email: string, password: string) =>
    api.post<{ token: string; user: User }>('/auth/login', { email, password }),
  getMe: () => api.get<User>('/auth/me'),
};

export const eventsAPI = {
  getEvents: () => api.get<Event[]>('/events'),
  createEvent: (event: Partial<Event>) => api.post<Event>('/events', event),
  updateEvent: (id: string, event: Partial<Event>) => api.put<Event>(`/events/${id}`, event),
  deleteEvent: (id: string) => api.delete(`/events/${id}`),
  moveEvent: (id: string, start: Date, end: Date) =>
    api.put<Event>(`/events/${id}/move`, { start, end }),
};

export const calendarAPI = {
  export: () => api.get('/calendar/export', { responseType: 'blob' }),
  import: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/calendar/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
