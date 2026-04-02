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
import { Link } from 'react-router-dom';
import { KeyRound, Copy, Check } from 'lucide-react';
import { forgotPassword } from '../../api/auth.api';
import { PATHS } from '../../routes/paths';

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type ForgotFormData = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  });

  const mutation = useMutation({
    mutationFn: (data: ForgotFormData) => forgotPassword(data.email),
    onSuccess: (result) => {
      setResetToken(result.resetToken);
    },
  });

  const copyToken = async () => {
    if (resetToken) {
      await navigator.clipboard.writeText(resetToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const onSubmit = (data: ForgotFormData) => mutation.mutate(data);

  return (
    <div style={{ maxWidth: '420px', margin: '2rem auto' }}>
      <div className="card">
        <div className="card-body" style={{ padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <KeyRound
              size={40}
              color="var(--color-primary)"
              style={{ marginBottom: '0.5rem' }}
            />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Forgot Password</h1>
            <p className="text-muted" style={{ marginTop: '0.25rem' }}>
              Enter your email to receive a reset token
            </p>
          </div>

          {!resetToken ? (
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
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
                  Something went wrong. Please try again.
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
                  'Send Reset Token'
                )}
              </button>
            </form>
          ) : (
            <div>
              <div
                style={{
                  background: 'var(--color-success-light)',
                  color: 'var(--color-success)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius)',
                  fontSize: '0.875rem',
                  marginBottom: '1rem',
                }}
              >
                A reset token has been generated. In production, this would be emailed to you.
              </div>

              <div className="form-group">
                <label className="form-label">Your Reset Token</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    value={resetToken}
                    readOnly
                    style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}
                  />
                  <button
                    className="btn btn-secondary"
                    onClick={copyToken}
                    aria-label="Copy token"
                    style={{ flexShrink: 0 }}
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
              </div>

              <Link
                to={PATHS.RESET_PASSWORD}
                className="btn btn-primary"
                style={{ width: '100%', textDecoration: 'none', textAlign: 'center' }}
              >
                Go to Reset Password
              </Link>
            </div>
          )}

          <p
            style={{
              textAlign: 'center',
              marginTop: '1.25rem',
              fontSize: '0.875rem',
              color: 'var(--color-gray-600)',
            }}
          >
            Remember your password?{' '}
            <Link to={PATHS.LOGIN}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
