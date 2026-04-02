/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { resetPassword } from '../../api/auth.api';
import { PATHS } from '../../routes/paths';

const resetSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be under 128 characters'),
});

type ResetFormData = z.infer<typeof resetSchema>;

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: ResetFormData) => resetPassword(data.token, data.newPassword),
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => navigate(PATHS.LOGIN), 3000);
    },
  });

  const onSubmit = (data: ResetFormData) => mutation.mutate(data);

  return (
    <div style={{ maxWidth: '420px', margin: '2rem auto' }}>
      <div className="card">
        <div className="card-body" style={{ padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <ShieldCheck
              size={40}
              color="var(--color-primary)"
              style={{ marginBottom: '0.5rem' }}
            />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Reset Password</h1>
            <p className="text-muted" style={{ marginTop: '0.25rem' }}>
              Enter your reset token and new password
            </p>
          </div>

          {success ? (
            <div>
              <div
                style={{
                  background: 'var(--color-success-light)',
                  color: 'var(--color-success)',
                  padding: '1rem',
                  borderRadius: 'var(--radius)',
                  textAlign: 'center',
                  marginBottom: '1rem',
                }}
              >
                Password reset successfully! Redirecting to login...
              </div>
              <Link
                to={PATHS.LOGIN}
                className="btn btn-primary"
                style={{ width: '100%', textDecoration: 'none', textAlign: 'center' }}
              >
                Go to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="form-group">
                <label htmlFor="token" className="form-label">
                  Reset Token
                </label>
                <input
                  id="token"
                  type="text"
                  className="form-input"
                  placeholder="Paste your reset token here"
                  style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}
                  aria-invalid={!!errors.token}
                  aria-describedby={errors.token ? 'token-error' : undefined}
                  {...register('token')}
                />
                {errors.token && (
                  <span id="token-error" className="form-error" role="alert">
                    {errors.token.message}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="newPassword" className="form-label">
                  New Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  className="form-input"
                  placeholder="At least 8 characters"
                  aria-invalid={!!errors.newPassword}
                  aria-describedby={errors.newPassword ? 'password-error' : undefined}
                  {...register('newPassword')}
                />
                {errors.newPassword && (
                  <span id="password-error" className="form-error" role="alert">
                    {errors.newPassword.message}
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
                  Invalid or expired reset token. Please request a new one.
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
                  'Reset Password'
                )}
              </button>
            </form>
          )}

          <p
            style={{
              textAlign: 'center',
              marginTop: '1.25rem',
              fontSize: '0.875rem',
              color: 'var(--color-gray-600)',
            }}
          >
            <Link to={PATHS.FORGOT_PASSWORD}>Request a new token</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
