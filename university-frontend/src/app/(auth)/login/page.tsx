"use client";

// use window navigation as a lightweight, framework-agnostic fallback for pushing routes
import { useState } from 'react';
// lightweight validation in place of zod to avoid adding a dependency here
import { useAuthStore } from '../../../lib/auth-store';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { AlertCircle } from 'lucide-react';

type FormData = { email: string; password: string; serverError?: string };

function validate(values: { email: string; password: string }) {
  const issues: Array<{ path: (string | number)[]; message: string }> = [];
  const email = values.email?.trim() ?? '';
  const password = values.password ?? '';

  // simple email check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    issues.push({ path: ['email'], message: 'Enter a valid email address' });
  }

  if (!password || password.length < 1) {
    issues.push({ path: ['password'], message: 'Password is required' });
  }

  return issues;
}

export default function LoginPage() {
  // lightweight push replacement to avoid relying on next/navigation types
  const router = { push: (path: string) => (typeof window !== 'undefined' ? window.location.assign(path) : undefined) };
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; serverError?: { message: string } }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearErrors(field?: keyof typeof errors) {
    if (!field) return setErrors({});
    setErrors((e) => {
      const next = { ...e };
      delete (next as any)[field];
      return next;
    });
  }

  function setError(field: string, payload: any) {
    setErrors((e) => ({ ...e, [field]: payload.message ?? payload }));
  }

  async function onSubmit() {
    clearErrors('serverError');
    try {
      const values = { email, password };
      const issues = validate(values);
      if (issues.length) throw { issues };
      setIsSubmitting(true);
      await login(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setIsSubmitting(false);
      if (err?.issues) {
        // zod validation errors
        err.issues.forEach((issue: any) => {
          const path = issue.path?.[0] as string | undefined;
          if (path) setError(path, { message: issue.message });
        });
        return;
      }

      setError('serverError', { message: err?.response?.data?.message ?? 'Invalid email or password. Please try again.' });
    }
  }

  return (
    <div className="animate-fade-up">
      <h1 className="font-display text-2xl font-semibold text-ink mb-1">Welcome back</h1>
      <p className="text-sm text-slate-500 mb-8">
        Sign in to access your courses, grades, and schedule.
      </p>

      {errors.serverError && (
        <div className="mb-5 flex items-start gap-2 rounded-md border border-rose/30 bg-rose/5 px-3 py-2.5 text-sm text-rose">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{errors.serverError.message}</span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="space-y-4"
      >
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email address</label>
          <Input
            id="email"
            type="email"
            placeholder="you@university.edu"
            autoComplete="email"
            error={errors.email as any}
            value={email}
            onChange={(e: any) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="password" className="mb-0 text-sm font-medium text-slate-700">Password</label>
            <a href="/forgot-password" className="text-xs text-slate-500 hover:text-ink underline">
              Forgot password?
            </a>
          </div>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password as any}
            value={password}
            onChange={(e: any) => setPassword(e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full" loading={isSubmitting}>
          Sign in
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        Don&apos;t have an account?{' '}
        <a href="/register" className="text-ink font-medium underline">
          Create one
        </a>
      </p>

      {/* Demo credentials helper */}
      <div className="mt-10 rounded-md border border-slate-200 bg-white px-4 py-3">
        <p className="text-xs font-medium text-slate-500 mb-1.5">Demo credentials</p>
        <p className="font-mono text-xs text-ink">student.ahmed@university.edu</p>
        <p className="font-mono text-xs text-ink">Password123!</p>
      </div>
    </div>
  );
}
