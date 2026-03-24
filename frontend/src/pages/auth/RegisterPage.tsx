'use client';

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlusIcon } from '@heroicons/react/24/solid';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import { useAuthStore } from '@stores/authStore';
import { useUIStore } from '@stores/uiStore';
import { authService } from '@services/authService';
import { RegisterData } from '@/types';

const registerSchema = z.object({
  name: z
    .string()
    .min(1, 'الاسم مطلوب')
    .min(2, 'الاسم يجب أن يكون حرفين على الأقل')
    .max(50, 'الاسم يجب ألا يزيد عن 50 حرف'),
  email: z
    .string()
    .min(1, 'البريد الإلكتروني مطلوب')
    .email('البريد الإلكتروني غير صحيح'),
  password: z
    .string()
    .min(1, 'كلمة المرور مطلوبة')
    .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'كلمة المرور يجب أن تحتوي على حرف كبير وصغير ورقم'
    ),
  confirmPassword: z.string().min(1, 'تأكيد كلمة المرور مطلوب'),
  agreeToTerms: z.boolean().refine(val => val === true, {
    message: 'يجب الموافقة على شروط الاستخدام',
  }),
}).refine(data => data.password === data.confirmPassword, {
  message: 'كلمتا المرور غير متطابقتان',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setLoading } = useAuthStore();
  const { addNotification } = useUIStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailChecking, setEmailChecking] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    watch,
    trigger,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const watchEmail = watch('email');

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

  // Check email availability on blur
  const handleEmailBlur = async () => {
    if (!watchEmail || !watchEmail.includes('@')) return;

    try {
      setEmailChecking(true);
      const result = await authService.checkEmailAvailability(watchEmail);
      if (!result.available) {
        setError('email', {
          message: 'البريد الإلكتروني مستخدم مسبقاً',
        });
      }
    } catch (error) {
      // Silent error, don't break the flow
      console.error('Email check failed:', error);
    } finally {
      setEmailChecking(false);
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    // Check network connection
    if (!isOnline) {
      setError('root', {
        message: 'لا يوجد اتصال بالإنترنت. يرجى التحقق من الاتصال والمحاولة مرة أخرى.',
      });
      return;
    }

    try {
      setLoading(true);
      const registerData: RegisterData = {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        confirmPassword: data.confirmPassword,
      };

      const response = await authService.register(registerData);

      // Auto login after successful registration
      login(response.user, response.token);

      addNotification({
        title: 'تم إنشاء الحساب بنجاح',
        message: `أهلاً بك ${response.user.name}! تم إنشاء حسابك بنجاح`,
        type: 'success',
        read: false,
        userId: response.user.id,
        createdAt: new Date().toISOString(),
      });

      navigate('/', { replace: true });
    } catch (error: any) {
      const errorMessage = error.message || 'حدث خطأ أثناء إنشاء الحساب';

      // Handle specific errors
      if (error.message?.includes('email')) {
        setError('email', { message: 'البريد الإلكتروني مستخدم مسبقاً' });
      } else {
        setError('root', { message: errorMessage });
      }

      addNotification({
        title: 'خطأ في إنشاء الحساب',
        message: errorMessage,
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
              <UserPlusIcon className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">
            إنشاء حساب جديد
          </h2>
          <p className="mt-2 text-sm text-secondary-400">
            أدخل بياناتك لإنشاء حساب جديد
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
            {/* Name */}
            <Input
              label="الاسم الكامل"
              type="text"
              placeholder="أدخل اسمك الكامل"
              {...register('name')}
              error={errors.name?.message}
              required
            />

            {/* Email */}
            <div className="relative">
              <Input
                label="البريد الإلكتروني"
                type="email"
                placeholder="example@email.com"
                {...register('email')}
                onBlur={handleEmailBlur}
                error={errors.email?.message}
                required
              />
              {emailChecking && (
                <div className="absolute left-3 top-9 text-secondary-400">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                </div>
              )}
            </div>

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

            {/* Password Strength Indicator */}
            {watch('password') && (
              <div className="space-y-2">
                <p className="text-xs text-secondary-400">قوة كلمة المرور:</p>
                <div className="flex space-x-1 rtl:space-x-reverse">
                  {[...Array(4)].map((_, i) => {
                    let strength = 0;
                    const password = watch('password');
                    if (password.length >= 8) strength++;
                    if (/[a-z]/.test(password)) strength++;
                    if (/[A-Z]/.test(password)) strength++;
                    if (/\d/.test(password)) strength++;

                    return (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded ${
                          i < strength
                            ? strength <= 2
                              ? 'bg-error-500'
                              : strength === 3
                              ? 'bg-warning-500'
                              : 'bg-success-500'
                            : 'bg-secondary-700'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Confirm Password */}
            <div className="relative">
              <Input
                label="تأكيد كلمة المرور"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('confirmPassword')}
                error={errors.confirmPassword?.message}
                required
              />
              <button
                type="button"
                className="absolute left-3 top-9 text-secondary-400 hover:text-white transition-colors"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Terms Agreement */}
            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  type="checkbox"
                  {...register('agreeToTerms')}
                  className="h-4 w-4 text-primary-600 bg-secondary-700 border-secondary-600 rounded focus:ring-primary-500 focus:ring-2"
                />
              </div>
              <div className="mr-3 text-sm">
                <label className="text-secondary-300">
                  أوافق على{' '}
                  <Link
                    to="/terms"
                    className="font-medium text-primary-400 hover:text-primary-300 transition-colors"
                  >
                    شروط الاستخدام
                  </Link>{' '}
                  و{' '}
                  <Link
                    to="/privacy"
                    className="font-medium text-primary-400 hover:text-primary-300 transition-colors"
                  >
                    سياسة الخصوصية
                  </Link>
                </label>
              </div>
            </div>
            {errors.agreeToTerms && (
              <p className="text-sm text-error-500">{errors.agreeToTerms.message}</p>
            )}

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
              {isSubmitting ? 'جاري إنشاء الحساب...' : !isOnline ? 'لا يوجد اتصال' : 'إنشاء الحساب'}
            </Button>
          </form>

          {/* Login link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-secondary-400">
              لديك حساب بالفعل؟{' '}
              <Link
                to="/login"
                className="font-medium text-primary-400 hover:text-primary-300 transition-colors"
              >
                تسجيل الدخول
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-secondary-500">
            بإنشاء الحساب، أنت توافق على{' '}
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

export default RegisterPage;