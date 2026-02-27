import axios from 'axios';
import type { Event, User } from '../types';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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
