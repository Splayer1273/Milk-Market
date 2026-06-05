import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

const variants = {
  default: 'bg-primary text-primary-foreground hover:bg-primary-700 shadow-sm',
  secondary:
    'bg-muted text-foreground hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600',
  outline:
    'border border-border bg-transparent hover:bg-muted dark:border-slate-600 dark:hover:bg-slate-800',
  ghost: 'hover:bg-muted dark:hover:bg-slate-800',
  danger: 'bg-danger text-danger-foreground hover:bg-red-600',
  success: 'bg-success text-success-foreground hover:bg-green-600',
  link: 'text-primary underline-offset-4 hover:underline p-0 h-auto',
};

const sizes = {
  default: 'h-10 px-4 py-2 text-sm',
  sm: 'h-8 px-3 text-xs rounded-md',
  lg: 'h-11 px-6 text-base rounded-lg',
  icon: 'h-10 w-10 p-0',
};

export const Button = forwardRef(
  (
    {
      className,
      variant = 'default',
      size = 'default',
      type = 'button',
      disabled,
      loading,
      children,
      ...props
    },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        'disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  )
);

Button.displayName = 'Button';
