'use client';

import React, { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  footer?: ReactNode;
  showNetworkStatus?: boolean;
  isOnline?: boolean;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  icon,
  footer,
  showNetworkStatus = false,
  isOnline = true,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-600/20">
              {icon}
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-2 text-sm text-secondary-400">
              {subtitle}
            </p>
          )}
        </div>

        {/* Form Container */}
        <div className="glass-dark rounded-xl p-8 border border-secondary-700">
          {/* Network Status */}
          {showNetworkStatus && !isOnline && (
            <div className="mb-6 p-4 bg-warning-500/10 border border-warning-500/20 rounded-lg">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-warning-500 ml-3"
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
                <p className="text-sm text-warning-400">لا يوجد اتصال بالإنترنت</p>
              </div>
            </div>
          )}

          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="text-center">
            {footer}
          </div>
        )}

        {/* Default Footer */}
        {!footer && (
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
        )}
      </div>
    </div>
  );
};

export default AuthLayout;