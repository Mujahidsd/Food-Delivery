import { forwardRef } from 'react';

export const Badge = forwardRef(
  ({ variant = 'default', size = 'md', dot = false, className = '', children, ...props }, ref) => {
    const variantStyles = {
      default: 'border border-gray-200 bg-gray-50 text-gray-700',
      success: 'border border-emerald-200 bg-emerald-50 text-emerald-700',
      warning: 'border border-amber-200 bg-amber-50 text-amber-800',
      danger: 'border border-red-200 bg-red-50 text-red-700',
      info: 'border border-blue-200 bg-blue-50 text-blue-700',
      primary: 'border border-primary-200 bg-primary-50 text-primary-800',
    };

    const sizeStyles = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-0.5 text-xs',
      lg: 'px-3 py-1 text-sm',
    };

    const dotColors = {
      default: 'bg-gray-400',
      success: 'bg-green-500',
      warning: 'bg-yellow-500',
      danger: 'bg-red-500',
      info: 'bg-blue-500',
      primary: 'bg-primary-500',
    };

    return (
      <span
        ref={ref}
        className={`inline-flex items-center gap-1.5 rounded-md font-medium ${variantStyles[variant] || variantStyles.default} ${sizeStyles[size] || sizeStyles.md} ${className}`}
        {...props}
      >
        {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} aria-hidden="true" />}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';