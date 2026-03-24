import { apiRequest } from './apiClient';
import { User, LoginForm, RegisterForm, ApiResponse } from '../types';

interface AuthResponse {
  user: User;
  token: string;
}

export const authService = {
  // Login user
  login: (credentials: LoginForm): Promise<{ data: AuthResponse }> =>
    apiRequest.post<AuthResponse>('/auth/login', credentials),

  // Register user
  register: (data: RegisterForm): Promise<{ data: AuthResponse }> =>
    apiRequest.post<AuthResponse>('/auth/register', data),

  // Logout user
  logout: (): Promise<{ data: { message: string } }> =>
    apiRequest.post('/auth/logout'),

  // Refresh token
  refreshToken: (token: string): Promise<{ data: AuthResponse }> =>
    apiRequest.post<AuthResponse>('/auth/refresh', { token }),

  // Forgot password
  forgotPassword: (email: string): Promise<{ data: { message: string } }> =>
    apiRequest.post('/auth/forgot-password', { email }),

  // Reset password
  resetPassword: (token: string, password: string): Promise<{ data: { message: string } }> =>
    apiRequest.post('/auth/reset-password', { token, password }),

  // Get current user
  getCurrentUser: (): Promise<{ data: User }> =>
    apiRequest.get<User>('/auth/me'),

  // Update user profile
  updateProfile: (data: Partial<User>): Promise<{ data: User }> =>
    apiRequest.patch<User>('/auth/profile', data),

  // Change password
  changePassword: (oldPassword: string, newPassword: string): Promise<{ data: { message: string } }> =>
    apiRequest.patch('/auth/change-password', { oldPassword, newPassword }),

  // Delete account
  deleteAccount: (password: string): Promise<{ data: { message: string } }> =>
    apiRequest.delete('/auth/account', { data: { password } }),
};