/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { apiClient } from './client';
import type { ApiEnvelope, User } from '../types';

export async function getProfile(userId: string): Promise<User> {
  const res = await apiClient.get<ApiEnvelope<User>>(`/api/v1/users/${userId}`);
  return res.data.data;
}

export async function getMe(): Promise<User> {
  const res = await apiClient.get<ApiEnvelope<User>>('/api/v1/users/me');
  return res.data.data;
}

export interface UserActivity {
  user: User;
  stats: {
    questionCount: number;
    answerCount: number;
  };
  questions: {
    id: string;
    title: string;
    voteCount: number;
    answerCount: number;
    createdAt: string;
  }[];
  answers: {
    id: string;
    questionId: string;
    questionTitle: string;
    voteCount: number;
    isAccepted: boolean;
    createdAt: string;
  }[];
}

export async function getUserActivity(userId: string): Promise<UserActivity> {
  const res = await apiClient.get<ApiEnvelope<UserActivity>>(`/api/v1/users/${userId}/activity`);
  return res.data.data;
}
