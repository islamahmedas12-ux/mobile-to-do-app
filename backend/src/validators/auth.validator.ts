import { z } from 'zod';

// Common validation patterns
const emailSchema = z.string()
  .email('Invalid email address')
  .toLowerCase()
  .trim();

const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password is too long')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/,
    'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character');

const usernameSchema = z.string()
  .min(3, 'Username must be at least 3 characters long')
  .max(30, 'Username is too long')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, hyphens, and underscores')
  .trim();

// Register validation
export const registerSchema = z.object({
  body: z.object({
    email: emailSchema,
    username: usernameSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    firstName: z.string()
      .min(1, 'First name is required')
      .max(50, 'First name is too long')
      .trim()
      .optional(),
    lastName: z.string()
      .min(1, 'Last name is required')
      .max(50, 'Last name is too long')
      .trim()
      .optional(),
    timezone: z.string()
      .max(50, 'Timezone is too long')
      .optional(),
    locale: z.string()
      .max(10, 'Locale is too long')
      .optional()
  }).refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })
});

// Login validation
export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z.string().min(1, 'Password is required'),
    rememberMe: z.boolean().optional().default(false),
    twoFactorCode: z.string()
      .length(6, 'Two-factor code must be 6 digits')
      .regex(/^\d{6}$/, 'Two-factor code must be numeric')
      .optional()
  })
});

// Forgot password validation
export const forgotPasswordSchema = z.object({
  body: z.object({
    email: emailSchema
  })
});

// Reset password validation
export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Reset token is required'),
    password: passwordSchema,
    confirmPassword: z.string()
  }).refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })
});

// Change password validation
export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmNewPassword: z.string()
  }).refine(data => data.newPassword === data.confirmNewPassword, {
    message: 'Passwords do not match',
    path: ['confirmNewPassword']
  })
});

// Email verification validation
export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Verification token is required')
  })
});

// Resend email verification validation
export const resendVerificationSchema = z.object({
  body: z.object({
    email: emailSchema
  })
});

// Refresh token validation
export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required')
  })
});

// OAuth callback validation
export const oauthCallbackSchema = z.object({
  query: z.object({
    code: z.string().min(1, 'OAuth code is required'),
    state: z.string().optional()
  })
});

// Two-factor setup validation
export const setupTwoFactorSchema = z.object({
  body: z.object({
    password: z.string().min(1, 'Password is required')
  })
});

// Two-factor verify validation
export const verifyTwoFactorSchema = z.object({
  body: z.object({
    code: z.string()
      .length(6, 'Two-factor code must be 6 digits')
      .regex(/^\d{6}$/, 'Two-factor code must be numeric'),
    token: z.string().min(1, 'Secret token is required')
  })
});

// Disable two-factor validation
export const disableTwoFactorSchema = z.object({
  body: z.object({
    password: z.string().min(1, 'Password is required'),
    code: z.string()
      .length(6, 'Two-factor code must be 6 digits')
      .regex(/^\d{6}$/, 'Two-factor code must be numeric')
  })
});

// Device validation
export const deviceInfoSchema = z.object({
  userAgent: z.string().optional(),
  ipAddress: z.string().ip().optional(),
  deviceName: z.string().max(100).optional(),
  deviceType: z.enum(['web', 'mobile', 'desktop', 'tablet']).optional()
});

// Session management validation
export const logoutAllSchema = z.object({
  body: z.object({
    password: z.string().min(1, 'Password is required')
  })
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type OAuthCallbackInput = z.infer<typeof oauthCallbackSchema>;
export type SetupTwoFactorInput = z.infer<typeof setupTwoFactorSchema>;
export type VerifyTwoFactorInput = z.infer<typeof verifyTwoFactorSchema>;
export type DisableTwoFactorInput = z.infer<typeof disableTwoFactorSchema>;
export type DeviceInfo = z.infer<typeof deviceInfoSchema>;
export type LogoutAllInput = z.infer<typeof logoutAllSchema>;