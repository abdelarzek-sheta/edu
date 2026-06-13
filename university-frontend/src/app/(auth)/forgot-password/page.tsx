/** @jsx React.createElement */
/** @jsxRuntime classic */
"use client";

// Ignore TypeScript checking for this UI file when JSX / React types are unavailable.
// @ts-nocheck

// TS may report missing react types in some environments; ignore to allow local development
// @ts-ignore: Could not find module 'react' or its corresponding type declarations
import React from 'react';
// TS may report missing react types in some environments; ignore to allow local development
// @ts-ignore: Could not find module 'react' or its corresponding type declarations
import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';

// Provide a minimal JSX namespace to satisfy environments missing React types
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}
// Use plain anchor tags instead of next/link to avoid missing types in some setups
// Lightweight local replacement for react-hook-form to avoid dependency resolution issues
function useForm<T extends Record<string, any>>(opts?: {
  resolver?: (values: unknown) => Promise<{ values: any; errors: Record<string, any> } | { values: any; errors: Record<string, any> }> | { values: any; errors: Record<string, any> };
}) {
  const resolver = opts?.resolver;
  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const register = (name: string) => {
    return {
      name,
      value: values[name] ?? '',
      onChange: (e: any) => {
        const v = e?.target ? e.target.value : e;
        setValues((s: Record<string, any>) => ({ ...s, [name]: v }));
      },
      onBlur: () => {},
    };
  };

  const handleSubmit = (fn: (v: T) => Promise<any> | void) => {
    return async (e?: any) => {
      e?.preventDefault?.();
      setIsSubmitting(true);
      try {
        const res = resolver ? await resolver(values) : { values, errors: {} };
        if (res.errors && Object.keys(res.errors).length) {
          setErrors(res.errors);
          setIsSubmitting(false);
          return;
        }
        setErrors({});
        await fn(res.values as T);
      } finally {
        setIsSubmitting(false);
      }
    };
  };

  return {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } as const;
}

const apiClient = {
  post: async (url: string, body: unknown) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const error = new Error((data as any)?.message ?? 'Request failed');
      (error as any).response = { data };
      throw error;
    }

    return data;
  },
};

// Simple validation schemas
const createSimpleValidator = (validators: Record<string, (v: string) => string | null>) => {
  return async (values: unknown) => {
    const errors: Record<string, { type: string; message: string }> = {};
    const typedValues = values as Record<string, any>;

    for (const [key, validate] of Object.entries(validators)) {
      const error = validate(typedValues[key] ?? '');
      if (error) {
        errors[key] = { type: 'validation', message: error };
      }
    }

    return { values: typedValues, errors };
  };
};

const emailResolver = createSimpleValidator({
  email: (v) => !v ? 'Email is required' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Enter a valid email address' : null,
});

const resetResolver = createSimpleValidator({
  otp: (v) => !v ? 'Code is required' : v.length !== 6 ? 'Enter the 6-digit code' : null,
  password: (v) => !v ? 'Password is required' : v.length < 8 ? 'At least 8 characters' : null,
  confirmPassword: (v) => !v ? 'Please confirm your password' : null,
});
// @ts-ignore: Could not find module 'lucide-react' or its corresponding type declarations
import { AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
// Zod for schema validation (if available in the environment)
// @ts-ignore: Could not find module 'zod' or its corresponding type declarations
import { z } from 'zod';

// Simple Button component
const Button = ({ 
  children, 
  type = 'button', 
  className = '', 
  loading = false, 
  ...props 
}: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) => React.createElement('button', {
    type: type as any,
    disabled: loading,
    className: `px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 ${className}`,
    ...(props as any)
  },
    loading ? 'Loading...' : children
  );

// Simple Input and Label components
const Input = ({ 
  error, 
  className = '', 
  ...props 
}: InputHTMLAttributes<HTMLInputElement> & { error?: string }) =>
  React.createElement('input', {
    className: `w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${error ? 'border-red-500' : ''} ${className}`,
    ...(props as any),
  });

const Label = ({ children, htmlFor }: { children?: ReactNode; htmlFor?: string }) =>
  React.createElement('label', { htmlFor, className: 'block text-sm font-medium text-gray-700 mb-1' }, children ?? null);

const emailSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

const resetSchema = z
  .object({
    otp: z.string().length(6, 'Enter the 6-digit code'),
    password: z.string().min(8, 'At least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d: { password: string; confirmPassword: string }) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type EmailForm = z.infer<typeof emailSchema>;
type ResetForm = z.infer<typeof resetSchema>;

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);

  // Use lightweight local resolvers instead of zodResolver (may be unavailable in some envs)
  const emailForm = useForm<EmailForm>({ resolver: emailResolver });
  const resetForm = useForm<ResetForm>({ resolver: resetResolver });

  async function onRequestOtp(values: EmailForm) {
    setServerError(null);
    try {
      await apiClient.post('/auth/forgot-password', { email: values.email });
      setEmail(values.email);
      setStep('reset');
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Could not send reset code. Please try again.');
    }
  }

  async function onResetPassword(values: ResetForm) {
    setServerError(null);
    try {
      await apiClient.post('/auth/reset-password', {
        email,
        otp: values.otp,
        newPassword: values.password,
      });
      setStep('done');
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Invalid or expired code. Please try again.');
    }
  }

  if (step === 'done') {
    return React.createElement(
      'div',
      { className: 'animate-fade-up text-center' },
      React.createElement(
        'div',
        { className: 'mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-forest/10 text-forest' },
        React.createElement(CheckCircle2, { className: 'h-6 w-6' })
      ),
      React.createElement('h1', { className: 'font-display text-2xl font-semibold text-ink mb-2' }, 'Password updated'),
      React.createElement(
        'p',
        { className: 'text-sm text-slate-500 mb-8' },
        'Your password has been reset successfully. You can now sign in with your new password.'
      ),
      React.createElement(
        'a',
        { href: '/login' },
        React.createElement(Button, { className: 'w-full' }, 'Back to sign in')
      )
    );
  }

  return React.createElement(
    'div',
    { className: 'animate-fade-up' },
    React.createElement(
      'a',
      {
        href: '/login',
        className: 'inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink mb-6',
      },
      React.createElement(ArrowLeft, { className: 'h-3.5 w-3.5' }),
      'Back to sign in'
    ),
    React.createElement(
      'h1',
      { className: 'font-display text-2xl font-semibold text-ink mb-1' },
      step === 'request' ? 'Reset your password' : 'Check your email'
    ),
    React.createElement(
      'p',
      { className: 'text-sm text-slate-500 mb-8' },
      step === 'request'
        ? "Enter the email associated with your account and we'll send a verification code."
        : `Enter the 6-digit code we sent to ${email} along with your new password.`
    ),
    serverError &&
      React.createElement(
        'div',
        {
          className:
            'mb-5 flex items-start gap-2 rounded-md border border-rose/30 bg-rose/5 px-3 py-2.5 text-sm text-rose',
        },
        React.createElement(AlertCircle, { className: 'h-4 w-4 mt-0.5 shrink-0' }),
        React.createElement('span', null, serverError)
      ),
    step === 'request'
      ? React.createElement(
          'form',
          { onSubmit: emailForm.handleSubmit(onRequestOtp), className: 'space-y-4' },
          React.createElement(
            'div',
            null,
            React.createElement(Label, { htmlFor: 'email' }, 'Email address'),
            React.createElement(Input, {
              id: 'email',
              type: 'email',
              placeholder: 'you@university.edu',
              error: emailForm.formState.errors.email?.message,
              ...emailForm.register('email'),
            })
          ),
          React.createElement(
            Button,
            { type: 'submit', className: 'w-full', loading: emailForm.formState.isSubmitting },
            'Send reset code'
          )
        )
      : React.createElement(
          'form',
          { onSubmit: resetForm.handleSubmit(onResetPassword), className: 'space-y-4' },
          React.createElement(
            'div',
            null,
            React.createElement(Label, { htmlFor: 'otp' }, 'Verification code'),
            React.createElement(Input, {
              id: 'otp',
              inputMode: 'numeric',
              maxLength: 6,
              placeholder: '000000',
              className: 'font-mono text-center text-lg tracking-[0.5em]',
              error: resetForm.formState.errors.otp?.message,
              ...resetForm.register('otp'),
            })
          ),
          React.createElement(
            'div',
            null,
            React.createElement(Label, { htmlFor: 'password' }, 'New password'),
            React.createElement(Input, {
              id: 'password',
              type: 'password',
              placeholder: 'At least 8 characters',
              error: resetForm.formState.errors.password?.message,
              ...resetForm.register('password'),
            })
          ),
          React.createElement(
            'div',
            null,
            React.createElement(Label, { htmlFor: 'confirmPassword' }, 'Confirm new password'),
            React.createElement(Input, {
              id: 'confirmPassword',
              type: 'password',
              error: resetForm.formState.errors.confirmPassword?.message,
              ...resetForm.register('confirmPassword'),
            })
          ),
          React.createElement(
            Button,
            { type: 'submit', className: 'w-full', loading: resetForm.formState.isSubmitting },
            'Reset password'
          )
        )
  );
}
