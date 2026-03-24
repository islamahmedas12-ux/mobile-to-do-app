'use client';

import { forwardRef } from 'react';
import { clsx } from 'clsx';
import { InputProps } from '@/types';

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type = 'text',
      placeholder,
      value,
      onChange,
      disabled = false,
      required = false,
      error,
      label,
      className,
      ...props
    },
    ref
  ) => {
    const inputClasses = clsx(
      'block w-full px-3 py-2 bg-secondary-800/50 border rounded-lg text-white placeholder-secondary-400 backdrop-blur-sm transition-colors focus:outline-none focus:ring-1',
      {
        'border-secondary-700 focus:border-primary-500 focus:ring-primary-500': !error,
        'border-error-500 focus:border-error-500 focus:ring-error-500': error,
        'opacity-50 cursor-not-allowed': disabled,
      },
      className
    );

    return (
      <div className="w-full">
        {label && (
          <label className="form-label">
            {label}
            {required && <span className="text-error-500 ml-1">*</span>}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className={inputClasses}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-error-500">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;