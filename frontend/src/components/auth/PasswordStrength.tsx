'use client';

import React from 'react';
import { clsx } from 'clsx';

interface PasswordStrengthProps {
  password: string;
  className?: string;
  showLabel?: boolean;
  showRequirements?: boolean;
}

interface PasswordRequirement {
  label: string;
  test: (password: string) => boolean;
  met: boolean;
}

const PasswordStrength: React.FC<PasswordStrengthProps> = ({
  password,
  className,
  showLabel = true,
  showRequirements = false,
}) => {
  const requirements: PasswordRequirement[] = [
    {
      label: 'على الأقل 8 أحرف',
      test: (pwd) => pwd.length >= 8,
      met: password.length >= 8,
    },
    {
      label: 'حرف كبير (A-Z)',
      test: (pwd) => /[A-Z]/.test(pwd),
      met: /[A-Z]/.test(password),
    },
    {
      label: 'حرف صغير (a-z)',
      test: (pwd) => /[a-z]/.test(pwd),
      met: /[a-z]/.test(password),
    },
    {
      label: 'رقم (0-9)',
      test: (pwd) => /\d/.test(pwd),
      met: /\d/.test(password),
    },
  ];

  const metRequirements = requirements.filter(req => req.met).length;
  const strength = metRequirements;

  const getStrengthInfo = () => {
    if (strength === 0) {
      return { label: '', color: 'bg-secondary-700' };
    } else if (strength <= 2) {
      return { label: 'ضعيف', color: 'bg-error-500' };
    } else if (strength === 3) {
      return { label: 'متوسط', color: 'bg-warning-500' };
    } else {
      return { label: 'قوي', color: 'bg-success-500' };
    }
  };

  const strengthInfo = getStrengthInfo();

  if (!password) return null;

  return (
    <div className={clsx('space-y-2', className)}>
      {showLabel && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-secondary-400">قوة كلمة المرور:</p>
          {strengthInfo.label && (
            <span
              className={clsx(
                'text-xs px-2 py-1 rounded-full',
                strength <= 2
                  ? 'text-error-400 bg-error-500/10'
                  : strength === 3
                  ? 'text-warning-400 bg-warning-500/10'
                  : 'text-success-400 bg-success-500/10'
              )}
            >
              {strengthInfo.label}
            </span>
          )}
        </div>
      )}

      {/* Strength bars */}
      <div className="flex space-x-1 rtl:space-x-reverse">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className={clsx(
              'h-1 flex-1 rounded transition-colors duration-300',
              i < strength ? strengthInfo.color : 'bg-secondary-700'
            )}
          />
        ))}
      </div>

      {/* Requirements checklist */}
      {showRequirements && (
        <div className="mt-3 space-y-1">
          {requirements.map((req, index) => (
            <div key={index} className="flex items-center text-xs">
              <div
                className={clsx(
                  'w-3 h-3 rounded-full mr-2 flex items-center justify-center transition-colors duration-200',
                  req.met
                    ? 'bg-success-500/20 text-success-400'
                    : 'bg-secondary-700 text-secondary-500'
                )}
              >
                {req.met ? (
                  <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <div className="w-1 h-1 bg-current rounded-full" />
                )}
              </div>
              <span
                className={clsx(
                  'transition-colors duration-200',
                  req.met ? 'text-secondary-300' : 'text-secondary-500'
                )}
              >
                {req.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PasswordStrength;