import axios from 'axios';
import type { Task, Column, Board } from '@/types/kanban';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Clerk JWT to every request
api.interceptors.request.use(async (config) => {
  // In production, get token from Clerk:
  // const token = await window.Clerk?.session?.getToken();
  const token = localStorage.getItem('clerk_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Board endpoints
export const boardsApi = {
  list: () => api.get<Board[]>('/boards'),
  create: (data: { title: string }) => api.post<Board>('/boards/create', data),
  delete: (id: string) => api.delete(`/boards/${id}`),
};

// Column endpoints
export const columnsApi = {
  list: (boardId: string) => api.get<Column[]>(`/columns?board_id=${boardId}`),
  create: (data: { title: string; board_id: string; order: number }) =>
    api.post<Column>('/columns/create', data),
  delete: (id: string) => api.delete(`/columns/${id}`),
};

// Task endpoints
export const tasksApi = {
  list: (boardId?: string) => api.get<Task[]>('/tasks', { params: { board_id: boardId } }),
  create: (data: Omit<Task, 'id' | 'created_at' | 'user_id'>) =>
    api.post<Task>('/tasks/create', data),
  update: (id: string, data: Partial<Task>) => api.put<Task>(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

export default api;
