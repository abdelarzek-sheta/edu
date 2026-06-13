import { InputHTMLAttributes, LabelHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

export const Label = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={clsx('block text-sm font-medium text-ink mb-1.5', className)}
      {...props}
    />
  ),
);
Label.displayName = 'Label';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <div>
      <input
        ref={ref}
        className={clsx(
          'w-full rounded-md border bg-white px-3 py-2 text-sm text-ink placeholder:text-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-gold/40 focus:border-gold',
          'transition-colors duration-150',
          error ? 'border-rose' : 'border-slate-200',
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-rose">{error}</p>}
    </div>
  ),
);
Input.displayName = 'Input';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => (
    <div>
      <select
        ref={ref}
        className={clsx(
          'w-full rounded-md border bg-white px-3 py-2 text-sm text-ink',
          'focus:outline-none focus:ring-2 focus:ring-gold/40 focus:border-gold',
          'transition-colors duration-150',
          error ? 'border-rose' : 'border-slate-200',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-rose">{error}</p>}
    </div>
  ),
);
Select.displayName = 'Select';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => (
    <div>
      <textarea
        ref={ref}
        className={clsx(
          'w-full rounded-md border bg-white px-3 py-2 text-sm text-ink placeholder:text-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-gold/40 focus:border-gold',
          'transition-colors duration-150 resize-none',
          error ? 'border-rose' : 'border-slate-200',
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-rose">{error}</p>}
    </div>
  ),
);
Textarea.displayName = 'Textarea';
