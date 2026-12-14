import { forwardRef } from 'react';

export const Card = forwardRef(
  ({ variant = 'default', padding = 'md', className = '', children, ...props }, ref) => {
    const variantStyles = {
    default: 'rounded-xl border border-gray-200 bg-white text-gray-950 shadow-sm',
    hover: 'rounded-xl border border-gray-200 bg-white text-gray-950 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
    'gradient-border': 'relative overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-950 shadow-sm',
    };

    const paddingStyles = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };
    const paddingClass = Object.prototype.hasOwnProperty.call(paddingStyles, padding)
      ? paddingStyles[padding]
      : paddingStyles.md;

    return (
      <div
        ref={ref}
        className={`${variantStyles[variant] || variantStyles.default} ${paddingClass} ${className}`}
        {...props}
      >
        {variant === 'gradient-border' && (
          <div
            className="absolute inset-0 bg-gradient-to-r from-primary-500 to-secondary-500 opacity-0 hover:opacity-100 transition-opacity duration-300"
            aria-hidden="true"
          />
        )}
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export const CardHeader = forwardRef(
  ({ className = '', children, ...props }, ref) => (
    <div ref={ref} className={`mb-4 ${className}`} {...props}>
      {children}
    </div>
  )
);

CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef(
  ({ className = '', children, ...props }, ref) => (
    <h3 ref={ref} className={`text-xl font-display font-bold text-gray-900 ${className}`} {...props}>
      {children}
    </h3>
  )
);

CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef(
  ({ className = '', children, ...props }, ref) => (
    <p ref={ref} className={`text-gray-600 mt-1 ${className}`} {...props}>
      {children}
    </p>
  )
);

CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef(
  ({ className = '', children, ...props }, ref) => (
    <div ref={ref} className={className} {...props}>
      {children}
    </div>
  )
);

CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef(
  ({ className = '', children, ...props }, ref) => (
    <div ref={ref} className={`mt-4 pt-4 border-t border-gray-100 ${className}`} {...props}>
      {children}
    </div>
  )
);

CardFooter.displayName = 'CardFooter';