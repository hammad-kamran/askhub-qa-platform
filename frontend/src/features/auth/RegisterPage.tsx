/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { register as registerApi } from '../../api/auth.api';
import { useAuthStore } from '../../stores/auth.store';
import { PATHS } from '../../routes/paths';

const registerSchema = z.object({
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(100, 'Display name must be under 100 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be under 128 characters'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: RegisterFormData) =>
      registerApi(data.email, data.password, data.displayName),
    onSuccess: (result) => {
      setAuth(result.user, result.tokens.accessToken, result.tokens.refreshToken);
      navigate(PATHS.HOME);
    },
  });

  const onSubmit = (data: RegisterFormData) => mutation.mutate(data);

  return (
    <div style={{ maxWidth: '420px', margin: '2rem auto' }}>
      <div className="card">
        <div className="card-body" style={{ padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <UserPlus
              size={40}
              color="var(--color-primary)"
              style={{ marginBottom: '0.5rem' }}
            />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Create Account</h1>
            <p className="text-muted" style={{ marginTop: '0.25rem' }}>
              Join the AskHub community
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-group">
              <label htmlFor="displayName" className="form-label">
                Display Name
              </label>
              <input
                id="displayName"
                type="text"
                className="form-input"
                placeholder="John Doe"
                aria-invalid={!!errors.displayName}
                aria-describedby={errors.displayName ? 'name-error' : undefined}
                {...register('displayName')}
              />
              {errors.displayName && (
                <span id="name-error" className="form-error" role="alert">
                  {errors.displayName.message}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                {...register('email')}
              />
              {errors.email && (
                <span id="email-error" className="form-error" role="alert">
                  {errors.email.message}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="At least 8 characters"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
                {...register('password')}
              />
              {errors.password && (
                <span id="password-error" className="form-error" role="alert">
                  {errors.password.message}
                </span>
              )}
            </div>

            {mutation.isError && (
              <div
                role="alert"
                style={{
                  background: 'var(--color-danger-light)',
                  color: 'var(--color-danger)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius)',
                  fontSize: '0.875rem',
                  marginBottom: '1rem',
                }}
              >
                Registration failed. The email may already be registered.
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <span className="spinner" style={{ width: '1rem', height: '1rem' }} />
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              marginTop: '1.25rem',
              fontSize: '0.875rem',
              color: 'var(--color-gray-600)',
            }}
          >
            Already have an account?{' '}
            <Link to={PATHS.LOGIN}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
