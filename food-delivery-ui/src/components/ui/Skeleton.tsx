import { HTMLAttributes, forwardRef } from 'react';
import { Badge } from './Badge';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
  width?: string | number;
  height?: string | number;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ variant = 'text', width, height, className = '', ...props }, ref) => {
    const baseStyles = 'animate-pulse bg-gray-200 rounded';

    const variantStyles = {
      text: 'h-4 rounded',
      circular: 'rounded-full',
      rectangular: 'rounded-xl',
      card: 'rounded-2xl',
    };

    const sizeStyles = {
      width: width ? `w-[${width}]` : 'w-full',
      height: height ? `h-[${height}]` : variant === 'text' ? 'h-4' : '',
    };

    return (
      <div
        ref={ref}
        className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles.width} ${sizeStyles.height} ${className}`}
        {...props}
        aria-hidden="true"
      />
    );
  }
);

Skeleton.displayName = 'Skeleton';

export function RestaurantCardSkeleton() {
  return (
    <div className="card overflow-hidden animate-in">
      <Skeleton variant="rectangular" height="200" className="w-full" />
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton variant="circular" width="48" height="48" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="40%" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Skeleton variant="text" width="80" height="20" />
          <Skeleton variant="text" width="80" height="20" />
          <Skeleton variant="text" width="80" height="20" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton variant="circular" width="16" height="16" />
            <Skeleton variant="text" width="50" />
          </div>
          <Skeleton variant="text" width="80" height="36" className="rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function MenuItemSkeleton() {
  return (
    <div className="card overflow-hidden p-4 animate-in">
      <div className="flex gap-4">
        <Skeleton variant="rectangular" width="80" height="80" className="rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-3 min-w-0">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Skeleton variant="text" width="70%" />
              <Skeleton variant="text" width="50%" />
            </div>
            <Skeleton variant="text" width="80" height="24" className="rounded-full" />
          </div>
          <Skeleton variant="text" width="90%" />
          <div className="flex items-center gap-4">
            <Skeleton variant="text" width="60" height="20" />
            <Skeleton variant="text" width="60" height="20" />
            <Skeleton variant="text" width="80" height="36" className="rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="card p-4 animate-in">
          <div className="flex gap-4">
            <Skeleton variant="rectangular" width="64" height="64" className="rounded-xl flex-shrink-0" />
            <div className="flex-1 space-y-2 min-w-0">
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" width="40%" />
              <div className="flex items-center justify-between">
                <Skeleton variant="text" width="80" height="32" className="rounded-xl" />
                <Skeleton variant="text" width="60" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrderCardSkeleton() {
  return (
    <div className="card p-6 animate-in">
      <div className="flex items-center justify-between mb-4">
        <div className="space-y-1">
          <Skeleton variant="text" width="120" />
          <Skeleton variant="text" width="80" />
        </div>
        <Badge size="sm" className="!bg-gray-200 !text-gray-600">
          <Skeleton variant="text" width="80" />
        </Badge>
      </div>
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="flex gap-4">
            <Skeleton variant="rectangular" width="56" height="56" className="rounded-xl flex-shrink-0" />
            <div className="flex-1 space-y-1 min-w-0">
              <Skeleton variant="text" width="50%" />
              <Skeleton variant="text" width="40%" />
            </div>
            <Skeleton variant="text" width="60" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <Skeleton variant="text" width="100" />
        <Skeleton variant="text" width="100" />
      </div>
    </div>
  );
}