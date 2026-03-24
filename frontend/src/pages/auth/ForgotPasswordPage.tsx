'use client';

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyIcon } from '@heroicons/react/24/solid';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import { useUIStore } from '@stores/uiStore';
import { authService } from '@services/authService';

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'البريد الإلكتروني مطلوب')
    .email('البريد الإلكتروني غير صحيح'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { addNotification } = useUIStore();
  const [emailSent, setEmailSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    getValues,
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      await authService.requestPasswordReset(data.email.trim().toLowerCase());

      setEmailSent(true);

      addNotification({
        title: 'تم إرسال رابط إعادة تعيين كلمة المرور',
        message: `تم إرسال رابط إعادة تعيين كلمة المرور إلى ${data.email}`,
        type: 'success',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });
    } catch (error: any) {
      const errorMessage = error.message || 'حدث خطأ أثناء إرسال رابط إعادة تعيين كلمة المرور';

      setError('root', { message: errorMessage });

      addNotification({
        title: 'خطأ في إرسال رابط إعادة التعيين',
        message: errorMessage,
        type: 'error',
        read: false,
        userId: '',
        createdAt: new Date().toISOString(),
      });
    }
  };

  const handleResendEmail = async () => {
    const email = getValues('email');
    if (email) {
      await onSubmit({ email });
    }
  };

  if (emailSent) {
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
                    d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
            </div>
            <h2 className="mt-6 text-3xl font-bold text-white">
              تم إرسال البريد الإلكتروني
            </h2>
            <p className="mt-2 text-sm text-secondary-400">
              تحقق من صندوق الوارد الخاص بك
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
                  تم إرسال رابط إعادة التعيين
                </h3>
                <p className="text-sm text-secondary-400">
                  تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.
                  يرجى التحقق من صندوق الوارد واتباع التعليمات.
                </p>
              </div>

              <div className="bg-secondary-800/50 rounded-lg p-4 text-right">
                <p className="text-xs text-secondary-400">
                  لم تستلم البريد الإلكتروني؟ تحقق من مجلد الرسائل غير المرغوب فيها أو{' '}
                  <button
                    onClick={handleResendEmail}
                    className="text-primary-400 hover:text-primary-300 transition-colors underline"
                  >
                    إعادة الإرسال
                  </button>
                </p>
              </div>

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
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/20">
              <KeyIcon className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">
            نسيت كلمة المرور؟
          </h2>
          <p className="mt-2 text-sm text-secondary-400">
            أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور
          </p>
        </div>

        {/* Form */}
        <div className="glass-dark rounded-xl p-8 border border-secondary-700">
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
              إرسال رابط إعادة التعيين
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

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-secondary-500">
            تذكرت كلمة المرور؟{' '}
            <Link
              to="/login"
              className="text-primary-400 hover:text-primary-300 transition-colors"
            >
              تسجيل الدخول
            </Link>
            {' أو '}
            <Link
              to="/register"
              className="text-primary-400 hover:text-primary-300 transition-colors"
            >
              إنشاء حساب جديد
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;