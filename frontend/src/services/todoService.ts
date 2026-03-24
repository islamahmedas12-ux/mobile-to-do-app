import { apiMethods } from './api';
import {
  Todo,
  TodoFormData,
  PaginatedResponse,
  FilterOptions,
  Subtask,
  Attachment,
} from '@/types';

export const todoService = {
  // Get all todos with pagination and filters
  getTodos: async (params?: {
    page?: number;
    limit?: number;
    filters?: FilterOptions;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<Todo>> => {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    // Add filters
    if (params?.filters) {
      const { filters } = params;
      if (filters.completed !== undefined) {
        queryParams.append('completed', filters.completed.toString());
      }
      if (filters.priority?.length) {
        filters.priority.forEach(p => queryParams.append('priority', p));
      }
      if (filters.category?.length) {
        filters.category.forEach(c => queryParams.append('category', c));
      }
      if (filters.project?.length) {
        filters.project.forEach(p => queryParams.append('project', p));
      }
      if (filters.tags?.length) {
        filters.tags.forEach(t => queryParams.append('tags', t));
      }
      if (filters.search) {
        queryParams.append('search', filters.search);
      }
      if (filters.dueDate?.start) {
        queryParams.append('dueDateStart', filters.dueDate.start);
      }
      if (filters.dueDate?.end) {
        queryParams.append('dueDateEnd', filters.dueDate.end);
      }
    }

    const response = await apiMethods.get<PaginatedResponse<Todo>>(
      `/todos?${queryParams.toString()}`
    );
    return response.data;
  },

  // Get single todo by ID
  getTodo: async (id: string): Promise<Todo> => {
    const response = await apiMethods.get<Todo>(`/todos/${id}`);
    return response.data;
  },

  // Create new todo
  createTodo: async (data: TodoFormData): Promise<Todo> => {
    const response = await apiMethods.post<Todo>('/todos', data);
    return response.data;
  },

  // Update existing todo
  updateTodo: async (id: string, data: Partial<TodoFormData>): Promise<Todo> => {
    const response = await apiMethods.patch<Todo>(`/todos/${id}`, data);
    return response.data;
  },

  // Delete todo
  deleteTodo: async (id: string): Promise<void> => {
    await apiMethods.delete(`/todos/${id}`);
  },

  // Toggle todo completion status
  toggleTodo: async (id: string): Promise<Todo> => {
    const response = await apiMethods.patch<Todo>(`/todos/${id}/toggle`);
    return response.data;
  },

  // Duplicate todo
  duplicateTodo: async (id: string): Promise<Todo> => {
    const response = await apiMethods.post<Todo>(`/todos/${id}/duplicate`);
    return response.data;
  },

  // Bulk operations
  bulkUpdate: async (ids: string[], data: Partial<TodoFormData>): Promise<Todo[]> => {
    const response = await apiMethods.patch<Todo[]>('/todos/bulk', {
      ids,
      updates: data,
    });
    return response.data;
  },

  bulkDelete: async (_ids: string[]): Promise<void> => {
    await apiMethods.delete('/todos/bulk');
  },

  bulkToggle: async (ids: string[]): Promise<Todo[]> => {
    const response = await apiMethods.patch<Todo[]>('/todos/bulk/toggle', { ids });
    return response.data;
  },

  // Subtask operations
  getSubtasks: async (todoId: string): Promise<Subtask[]> => {
    const response = await apiMethods.get<Subtask[]>(`/todos/${todoId}/subtasks`);
    return response.data;
  },

  createSubtask: async (todoId: string, title: string): Promise<Subtask> => {
    const response = await apiMethods.post<Subtask>(`/todos/${todoId}/subtasks`, {
      title,
    });
    return response.data;
  },

  updateSubtask: async (
    todoId: string,
    subtaskId: string,
    data: Partial<Subtask>
  ): Promise<Subtask> => {
    const response = await apiMethods.patch<Subtask>(
      `/todos/${todoId}/subtasks/${subtaskId}`,
      data
    );
    return response.data;
  },

  deleteSubtask: async (todoId: string, subtaskId: string): Promise<void> => {
    await apiMethods.delete(`/todos/${todoId}/subtasks/${subtaskId}`);
  },

  toggleSubtask: async (todoId: string, subtaskId: string): Promise<Subtask> => {
    const response = await apiMethods.patch<Subtask>(
      `/todos/${todoId}/subtasks/${subtaskId}/toggle`
    );
    return response.data;
  },

  // Attachment operations
  getAttachments: async (todoId: string): Promise<Attachment[]> => {
    const response = await apiMethods.get<Attachment[]>(`/todos/${todoId}/attachments`);
    return response.data;
  },

  uploadAttachment: async (
    todoId: string,
    file: File,
    _onProgress?: (progress: number) => void
  ): Promise<Attachment> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiMethods.post<Attachment>(
      `/todos/${todoId}/attachments`,
      formData
    );
    return response.data;
  },

  deleteAttachment: async (todoId: string, attachmentId: string): Promise<void> => {
    await apiMethods.delete(`/todos/${todoId}/attachments/${attachmentId}`);
  },

  // Statistics and analytics
  getStats: async (): Promise<{
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    completionRate: number;
    avgCompletionTime: number;
  }> => {
    const response = await apiMethods.get<{
      total: number;
      completed: number;
      pending: number;
      overdue: number;
      completionRate: number;
      avgCompletionTime: number;
    }>('/todos/stats');
    return response.data;
  },

  getWeeklyStats: async (): Promise<Array<{
    date: string;
    created: number;
    completed: number;
  }>> => {
    const response = await apiMethods.get<Array<{
      date: string;
      created: number;
      completed: number;
    }>>('/todos/stats/weekly');
    return response.data;
  },

  // Search and filters
  searchTodos: async (query: string, limit?: number): Promise<Todo[]> => {
    const params = new URLSearchParams({ query });
    if (limit) params.append('limit', limit.toString());

    const response = await apiMethods.get<Todo[]>(`/todos/search?${params.toString()}`);
    return response.data;
  },

  // Export/Import
  exportTodos: async (format: 'json' | 'csv', filters?: FilterOptions): Promise<Blob> => {
    const params = new URLSearchParams({ format });

    if (filters) {
      // Add filter params similar to getTodos
      if (filters.completed !== undefined) {
        params.append('completed', filters.completed.toString());
      }
      // ... add other filters
    }

    const response = await apiMethods.get(`/todos/export?${params.toString()}`);
    return response.data as Blob;
  },

  importTodos: async (file: File): Promise<{ imported: number; errors: string[] }> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiMethods.post<{ imported: number; errors: string[] }>(
      '/todos/import',
      formData
    );
    return response.data;
  },
};