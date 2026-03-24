// ========================
// Core Types
// ========================

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'user' | 'admin';
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category?: string;
  tags: string[];
  dueDate?: string;
  userId: string;
  projectId?: string;
  assignedTo?: string;
  subtasks: Subtask[];
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  userId: string;
  todos: Todo[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  userId: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  todoId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  userId: string;
  createdAt: string;
}

// ========================
// API Response Types
// ========================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  error?: string;
  statusCode?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// ========================
// Auth Types
// ========================

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface ResetPasswordData {
  token: string;
  password: string;
  confirmPassword: string;
}

// ========================
// Form Types
// ========================

export interface TodoFormData {
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  category?: string;
  tags: string[];
  dueDate?: string;
  projectId?: string;
  assignedTo?: string;
}

export interface ProjectFormData {
  name: string;
  description?: string;
  color: string;
}

export interface CategoryFormData {
  name: string;
  color: string;
}

// ========================
// UI State Types
// ========================

export interface ViewMode {
  type: 'list' | 'grid' | 'kanban' | 'calendar';
  groupBy?: 'none' | 'priority' | 'category' | 'project' | 'dueDate';
  sortBy: 'createdAt' | 'updatedAt' | 'dueDate' | 'priority' | 'title';
  sortOrder: 'asc' | 'desc';
}

export interface FilterOptions {
  completed?: boolean;
  priority?: ('low' | 'medium' | 'high')[];
  category?: string[];
  project?: string[];
  tags?: string[];
  dueDate?: {
    start?: string;
    end?: string;
  };
  search?: string;
}

export interface ThemeSettings {
  mode: 'light' | 'dark' | 'system';
  primaryColor: string;
  fontSize: 'small' | 'medium' | 'large';
  compactMode: boolean;
}

// ========================
// Utility Types
// ========================

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredField<T, K extends keyof T> = T & Required<Pick<T, K>>;

export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
}

export interface SelectOption {
  value: string;
  label: string;
  color?: string;
  icon?: string;
}

// ========================
// Event Types
// ========================

export interface SocketEvent {
  type: 'todo:created' | 'todo:updated' | 'todo:deleted' | 'notification:new';
  data: any;
  userId: string;
  timestamp: string;
}

// ========================
// Hook Return Types
// ========================

export interface UseApiReturn<T> extends LoadingState {
  data?: T;
  mutate: () => void;
}

export interface UsePaginationReturn<T> extends LoadingState {
  data: T[];
  pagination: PaginatedResponse<T>['pagination'];
  loadMore: () => void;
  hasMore: boolean;
  refresh: () => void;
}

// ========================
// Store Types
// ========================

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface TodoState {
  todos: Todo[];
  selectedTodo: Todo | null;
  filters: FilterOptions;
  viewMode: ViewMode;
  isLoading: boolean;
}

export interface UIState {
  theme: ThemeSettings;
  sidebarOpen: boolean;
  notifications: Notification[];
  modals: {
    todo: boolean;
    project: boolean;
    category: boolean;
    profile: boolean;
  };
}

// ========================
// Component Props Types
// ========================

export interface BaseProps {
  className?: string;
  children?: React.ReactNode;
}

export interface IconProps extends BaseProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
}

export interface ButtonProps extends BaseProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
}

export interface InputProps extends BaseProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  placeholder?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  label?: string;
}

// ========================
// Constants
// ========================

export const PRIORITY_COLORS = {
  low: 'text-green-500 bg-green-500/10',
  medium: 'text-yellow-500 bg-yellow-500/10',
  high: 'text-red-500 bg-red-500/10',
} as const;

export const PRIORITY_LABELS = {
  low: 'منخفض',
  medium: 'متوسط',
  high: 'عالي',
} as const;

export const DEFAULT_COLORS = [
  '#6366f1', '#8b5cf6', '#06b6d4', '#10b981',
  '#f59e0b', '#ef4444', '#ec4899', '#84cc16',
] as const;