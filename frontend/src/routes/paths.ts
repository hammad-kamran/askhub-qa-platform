/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

export const PATHS = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  ASK_QUESTION: '/ask',
  QUESTION_DETAIL: '/questions/:id',
  PROFILE: '/profile/:id',
} as const;

export function questionDetailPath(id: string): string {
  return `/questions/${id}`;
}

export function profilePath(id: string): string {
  return `/profile/${id}`;
}
