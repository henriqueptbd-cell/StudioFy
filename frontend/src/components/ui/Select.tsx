import React from 'react';
import { cn } from '@/utils/cn';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className, children, ...props }, ref) => (
    <label className={cn('block', className)}>
      {label && <span className="mb-2 block text-sm font-semibold text-zinc-700">{label}</span>}
      <select
        ref={ref}
        className={cn(
          'h-12 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-base outline-none transition-colors duration-150 focus:border-zinc-500',
          error && 'border-rose-300 focus:border-rose-400',
        )}
        {...props}
      >
        {children}
      </select>
      {error && <span className="mt-1.5 block text-sm text-rose-600">{error}</span>}
    </label>
  ),
);

Select.displayName = 'Select';
