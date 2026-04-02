/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { apiClient } from './client';
import type { ApiEnvelope, AuthResponse } from '../types';

export async function register(
  email: string,
  password: string,
  displayName: string,
): Promise<AuthResponse> {
  const res = await apiClient.post<ApiEnvelope<AuthResponse>>('/api/v1/auth/register', {
    email,
    password,
    displayName,
  });
  return res.data.data;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await apiClient.post<ApiEnvelope<AuthResponse>>('/api/v1/auth/login', {
    email,
    password,
  });
  return res.data.data;
}

export async function forgotPassword(email: string): Promise<{ message: string; resetToken: string }> {
  const res = await apiClient.post<ApiEnvelope<{ message: string; resetToken: string }>>(
    '/api/v1/auth/forgot-password',
    { email },
  );
  return res.data.data;
}

export async function resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
  const res = await apiClient.post<ApiEnvelope<{ message: string }>>(
    '/api/v1/auth/reset-password',
    { token, newPassword },
  );
  return res.data.data;
}
