'use client';

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircleIcon } from '@heroicons/react/24/solid';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import { useAuthStore } from '@stores/authStore';
import { useUIStore } from '@stores/uiStore';
import { authService } from '@services/authService';
import { LoginCredentials } from '@/types';

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'البريد الإلكتروني مطلوب')
    .email('البريد الإلكتروني غير صحيح'),
  password: z
    .string()
    .min(1, 'كلمة المرور مطلوبة')
    .min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
  rememberMe: z.boolean().default(false),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setLoading } = useAuthStore();
  const { addNotification } = useUIStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  // Monitor network connection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const onSubmit = async (data: LoginFormData) => {
    // Check network connection
    if (!isOnline) {
      setError('root', {
        message: 'لا يوجد اتصال بالإنترنت. يرجى التحقق من الاتصال والمحاولة مرة أخرى.',
      });
      return;
    }

    try {
      setLoading(true);
      const credentials: LoginCredentials = {
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      };

      const response = await authService.login(credentials);

      // Store refresh token if remember me is checked
      if (data.rememberMe && response.refreshToken) {
        localStorage.setItem('refresh_token', response.refreshToken);
      }

      login(response.user, response.token);

      addNotification({
        title: 'تم تسجيل الدخول بنجاح',
        message: `أهلاً بك ${response.user.name}`,
        type: 'success',
        read: false,
        userId: response.user.id,
        createdAt: new Date().toISOString(),
      });

      navigate('/', { replace: true });
    } catch (error: any) {
      setError('root', {
        message: error.message || 'حدث خطأ أثناء تسجيل الدخول',
      });

      addNotification({
        title: 'خطأ في تسجيل الدخول',
        message: error.message || 'حدث خطأ أثناء تسجيل الدخول',
        type: 'error',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/20">
              <CheckCircleIcon className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">
            تسجيل الدخول
          </h2>
          <p className="mt-2 text-sm text-secondary-400">
            أدخل بياناتك للوصول إلى حسابك
          </p>
        </div>

        {/* Form */}
        <div className="glass-dark rounded-xl p-8 border border-secondary-700">
          {/* Network status */}
          {!isOnline && (
            <div className="mb-6 p-4 bg-warning-500/10 border border-warning-500/20 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-warning-500 ml-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <p className="text-sm text-warning-400">لا يوجد اتصال بالإنترنت</p>
              </div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Email */}
            <Input
              label="البريد الإلكتروني"
              type="email"
              placeholder="example@email.com"
              {...register('email')}
              error={errors.email?.message}
              required
            />

            {/* Password */}
            <div className="relative">
              <Input
                label="كلمة المرور"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password')}
                error={errors.password?.message}
                required
              />
              <button
                type="button"
                className="absolute left-3 top-9 text-secondary-400 hover:text-white transition-colors"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  {...register('rememberMe')}
                  className="h-4 w-4 text-primary-600 bg-secondary-700 border-secondary-600 rounded focus:ring-primary-500 focus:ring-2"
                />
                <label className="mr-2 block text-sm text-secondary-300">
                  تذكرني
                </label>
              </div>

              <div className="text-sm">
                <Link
                  to="/forgot-password"
                  className="font-medium text-primary-400 hover:text-primary-300 transition-colors"
                >
                  نسيت كلمة المرور؟
                </Link>
              </div>
            </div>

            {/* Error message */}
            {errors.root && (
              <div className="p-4 bg-error-500/10 border border-error-500/20 rounded-lg">
                <p className="text-sm text-error-400">{errors.root.message}</p>
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={isSubmitting}
              disabled={isSubmitting || !isOnline}
            >
              {isSubmitting ? 'جاري تسجيل الدخول...' : !isOnline ? 'لا يوجد اتصال' : 'تسجيل الدخول'}
            </Button>
          </form>

          {/* Register link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-secondary-400">
              ليس لديك حساب؟{' '}
              <Link
                to="/register"
                className="font-medium text-primary-400 hover:text-primary-300 transition-colors"
              >
                إنشاء حساب جديد
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-secondary-500">
            بتسجيل الدخول، أنت توافق على{' '}
            <Link to="/terms" className="text-primary-400 hover:text-primary-300">
              شروط الاستخدام
            </Link>{' '}
            و{' '}
            <Link to="/privacy" className="text-primary-400 hover:text-primary-300">
              سياسة الخصوصية
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;