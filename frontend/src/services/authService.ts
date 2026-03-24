import { apiMethods } from './api';
import {
  User,
  LoginCredentials,
  RegisterData,
  AuthResponse,
  ResetPasswordData,
} from '@/types';

export const authService = {
  // Login user
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await apiMethods.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  // Register new user
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await apiMethods.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  // Logout user
  logout: async (): Promise<void> => {
    await apiMethods.post('/auth/logout');
  },

  // Get current user profile
  getProfile: async (): Promise<User> => {
    const response = await apiMethods.get<User>('/auth/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (updates: Partial<User>): Promise<User> => {
    const response = await apiMethods.patch<User>('/auth/profile', updates);
    return response.data;
  },

  // Change password
  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> => {
    await apiMethods.patch('/auth/password', data);
  },

  // Request password reset
  requestPasswordReset: async (email: string): Promise<void> => {
    await apiMethods.post('/auth/forgot-password', { email });
  },

  // Reset password
  resetPassword: async (data: ResetPasswordData): Promise<void> => {
    await apiMethods.post('/auth/reset-password', data);
  },

  // Verify email
  verifyEmail: async (token: string): Promise<void> => {
    await apiMethods.post('/auth/verify-email', { token });
  },

  // Resend verification email
  resendVerification: async (): Promise<void> => {
    await apiMethods.post('/auth/resend-verification');
  },

  // Refresh token
  refreshToken: async (refreshToken: string): Promise<{ token: string; refreshToken: string }> => {
    const response = await apiMethods.post<{ token: string; refreshToken: string }>(
      '/auth/refresh',
      { refreshToken }
    );
    return response.data;
  },

  // Check if email is available
  checkEmailAvailability: async (email: string): Promise<{ available: boolean }> => {
    const response = await apiMethods.post<{ available: boolean }>(
      '/auth/check-email',
      { email }
    );
    return response.data;
  },

  // Enable two-factor authentication
  enableTwoFactor: async (): Promise<{ qrCode: string; secret: string }> => {
    const response = await apiMethods.post<{ qrCode: string; secret: string }>('/auth/2fa/enable');
    return response.data;
  },

  // Verify two-factor authentication
  verifyTwoFactor: async (token: string, secret: string): Promise<void> => {
    await apiMethods.post('/auth/2fa/verify', { token, secret });
  },

  // Disable two-factor authentication
  disableTwoFactor: async (token: string): Promise<void> => {
    await apiMethods.post('/auth/2fa/disable', { token });
  },

  // Get user sessions
  getSessions: async (): Promise<Array<{
    id: string;
    device: string;
    location: string;
    lastActive: string;
    current: boolean;
  }>> => {
    const response = await apiMethods.get<Array<{
      id: string;
      device: string;
      location: string;
      lastActive: string;
      current: boolean;
    }>>('/auth/sessions');
    return response.data;
  },

  // Revoke session
  revokeSession: async (sessionId: string): Promise<void> => {
    await apiMethods.delete(`/auth/sessions/${sessionId}`);
  },

  // Revoke all sessions except current
  revokeAllOtherSessions: async (): Promise<void> => {
    await apiMethods.post('/auth/sessions/revoke-others');
  },

  // Delete account
  deleteAccount: async (_password: string): Promise<void> => {
    await apiMethods.delete('/auth/account');
  },
};