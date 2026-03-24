import { apiRequest } from './apiClient';
import { Task, Category, TaskForm, CategoryForm, TaskFilter, PaginatedResponse } from '../types';

export const taskService = {
  // Task endpoints
  getTasks: (filter?: TaskFilter): Promise<{ data: Task[] }> => {
    const params = new URLSearchParams();

    if (filter?.search) params.append('search', filter.search);
    if (filter?.categoryId) params.append('categoryId', filter.categoryId);
    if (filter?.priority) params.append('priority', filter.priority);
    if (filter?.completed !== null) params.append('completed', filter.completed.toString());
    if (filter?.sortBy) params.append('sortBy', filter.sortBy);
    if (filter?.sortOrder) params.append('sortOrder', filter.sortOrder);

    const queryString = params.toString();
    return apiRequest.get<Task[]>(`/tasks${queryString ? `?${queryString}` : ''}`);
  },

  getTask: (id: string): Promise<{ data: Task }> =>
    apiRequest.get<Task>(`/tasks/${id}`),

  createTask: (data: TaskForm): Promise<{ data: Task }> =>
    apiRequest.post<Task>('/tasks', data),

  updateTask: (id: string, data: Partial<TaskForm>): Promise<{ data: Task }> =>
    apiRequest.patch<Task>(`/tasks/${id}`, data),

  deleteTask: (id: string): Promise<{ data: { message: string } }> =>
    apiRequest.delete(`/tasks/${id}`),

  toggleComplete: (id: string): Promise<{ data: Task }> =>
    apiRequest.patch<Task>(`/tasks/${id}/toggle`),

  // Category endpoints
  getCategories: (): Promise<{ data: Category[] }> =>
    apiRequest.get<Category[]>('/categories'),

  getCategory: (id: string): Promise<{ data: Category }> =>
    apiRequest.get<Category>(`/categories/${id}`),

  createCategory: (data: CategoryForm): Promise<{ data: Category }> =>
    apiRequest.post<Category>('/categories', data),

  updateCategory: (id: string, data: Partial<CategoryForm>): Promise<{ data: Category }> =>
    apiRequest.patch<Category>(`/categories/${id}`, data),

  deleteCategory: (id: string): Promise<{ data: { message: string } }> =>
    apiRequest.delete(`/categories/${id}`),

  // Subtask endpoints
  addSubtask: (taskId: string, title: string): Promise<{ data: Task }> =>
    apiRequest.post<Task>(`/tasks/${taskId}/subtasks`, { title }),

  updateSubtask: (taskId: string, subtaskId: string, data: { title?: string; completed?: boolean }): Promise<{ data: Task }> =>
    apiRequest.patch<Task>(`/tasks/${taskId}/subtasks/${subtaskId}`, data),

  deleteSubtask: (taskId: string, subtaskId: string): Promise<{ data: Task }> =>
    apiRequest.delete<Task>(`/tasks/${taskId}/subtasks/${subtaskId}`),

  // Attachment endpoints
  uploadAttachment: (taskId: string, file: FormData): Promise<{ data: Task }> =>
    apiRequest.post<Task>(`/tasks/${taskId}/attachments`, file, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deleteAttachment: (taskId: string, attachmentId: string): Promise<{ data: Task }> =>
    apiRequest.delete<Task>(`/tasks/${taskId}/attachments/${attachmentId}`),

  // Analytics endpoints
  getTaskStats: (): Promise<{ data: { total: number; completed: number; pending: number; overdue: number } }> =>
    apiRequest.get('/tasks/stats'),

  getTasksByPriority: (): Promise<{ data: { priority: string; count: number }[] }> =>
    apiRequest.get('/tasks/stats/priority'),

  getTasksByCategory: (): Promise<{ data: { categoryId: string; categoryName: string; count: number }[] }> =>
    apiRequest.get('/tasks/stats/category'),
};