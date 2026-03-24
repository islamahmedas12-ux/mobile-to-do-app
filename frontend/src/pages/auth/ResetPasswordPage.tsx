'use client';

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LockClosedIcon } from '@heroicons/react/24/solid';
import { EyeIcon, EyeSlashIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import { useUIStore } from '@stores/uiStore';
import { authService } from '@services/authService';
import { ResetPasswordData } from '@/types';

const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(1, 'كلمة المرور الجديدة مطلوبة')
    .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'كلمة المرور يجب أن تحتوي على حرف كبير وصغير ورقم'
    ),
  confirmPassword: z.string().min(1, 'تأكيد كلمة المرور مطلوب'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'كلمتا المرور غير متطابقتان',
  path: ['confirmPassword'],
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addNotification } = useUIStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  const token = searchParams.get('token');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    watch,
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  // Validate token on mount
  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      return;
    }

    // You could add an API call here to validate the token
    // For now, we'll assume it's valid if it exists
    setTokenValid(true);
  }, [token]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      setError('root', { message: 'رابط إعادة التعيين غير صحيح' });
      return;
    }

    try {
      const resetData: ResetPasswordData = {
        token,
        password: data.password,
        confirmPassword: data.confirmPassword,
      };

      await authService.resetPassword(resetData);

      setResetSuccess(true);

      addNotification({
        title: 'تم تغيير كلمة المرور بنجاح',
        message: 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة',
        type: 'success',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });

      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error: any) {
      const errorMessage = error.message || 'حدث خطأ أثناء إعادة تعيين كلمة المرور';

      if (error.message?.includes('token') || error.message?.includes('expired')) {
        setTokenValid(false);
      } else {
        setError('root', { message: errorMessage });
      }

      addNotification({
        title: 'خطأ في إعادة تعيين كلمة المرور',
        message: errorMessage,
        type: 'error',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });
    }
  };

  // Invalid token page
  if (tokenValid === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div className="text-center">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-error-600 rounded-2xl flex items-center justify-center shadow-lg shadow-error-600/20">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
              </div>
            </div>
            <h2 className="mt-6 text-3xl font-bold text-white">
              رابط غير صحيح
            </h2>
            <p className="mt-2 text-sm text-secondary-400">
              رابط إعادة تعيين كلمة المرور غير صحيح أو منتهي الصلاحية
            </p>
          </div>

          {/* Error message */}
          <div className="glass-dark rounded-xl p-8 border border-secondary-700 text-center">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-error-500/20 rounded-full flex items-center justify-center mx-auto">
                <svg
                  className="w-6 h-6 text-error-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-medium text-white">
                  رابط غير صحيح
                </h3>
                <p className="text-sm text-secondary-400">
                  رابط إعادة تعيين كلمة المرور غير صحيح أو منتهي الصلاحية.
                  يرجى طلب رابط جديد.
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => navigate('/forgot-password')}
                  className="w-full"
                >
                  طلب رابط جديد
                </Button>

                <Button
                  onClick={() => navigate('/login')}
                  className="w-full"
                  variant="secondary"
                >
                  <ArrowRightIcon className="w-4 h-4 ml-2" />
                  العودة إلى تسجيل الدخول
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success page
  if (resetSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div className="text-center">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-success-600 rounded-2xl flex items-center justify-center shadow-lg shadow-success-600/20">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
            <h2 className="mt-6 text-3xl font-bold text-white">
              تم بنجاح!
            </h2>
            <p className="mt-2 text-sm text-secondary-400">
              تم تغيير كلمة المرور بنجاح
            </p>
          </div>

          {/* Success message */}
          <div className="glass-dark rounded-xl p-8 border border-secondary-700 text-center">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-success-500/20 rounded-full flex items-center justify-center mx-auto">
                <svg
                  className="w-6 h-6 text-success-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-medium text-white">
                  تم تغيير كلمة المرور
                </h3>
                <p className="text-sm text-secondary-400">
                  تم تغيير كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.
                  سيتم توجيهك إلى صفحة تسجيل الدخول خلال ثوانٍ قليلة.
                </p>
              </div>

              <Button
                onClick={() => navigate('/login')}
                className="w-full"
              >
                تسجيل الدخول الآن
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (tokenValid === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">جاري التحقق من الرابط...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/20">
              <LockClosedIcon className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">
            إعادة تعيين كلمة المرور
          </h2>
          <p className="mt-2 text-sm text-secondary-400">
            أدخل كلمة المرور الجديدة لحسابك
          </p>
        </div>

        {/* Form */}
        <div className="glass-dark rounded-xl p-8 border border-secondary-700">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* New Password */}
            <div className="relative">
              <Input
                label="كلمة المرور الجديدة"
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

            {/* Confirm New Password */}
            <div className="relative">
              <Input
                label="تأكيد كلمة المرور الجديدة"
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
              disabled={isSubmitting}
            >
              تغيير كلمة المرور
            </Button>
          </form>

          {/* Back to login */}
          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center text-sm text-secondary-400 hover:text-white transition-colors"
            >
              <ArrowRightIcon className="w-4 h-4 ml-2" />
              العودة إلى تسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;