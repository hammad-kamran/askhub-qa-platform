/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { apiClient } from './client';
import type { ApiEnvelope, Answer } from '../types';

export async function getAnswers(questionId: string): Promise<Answer[]> {
  const res = await apiClient.get<ApiEnvelope<Answer[]>>(
    `/api/v1/questions/${questionId}/answers`,
  );
  return res.data.data;
}

export async function createAnswer(questionId: string, body: string): Promise<Answer> {
  const res = await apiClient.post<ApiEnvelope<Answer>>(
    `/api/v1/questions/${questionId}/answers`,
    { body },
  );
  return res.data.data;
}

export async function acceptAnswer(answerId: string): Promise<Answer> {
  const res = await apiClient.patch<ApiEnvelope<Answer>>(
    `/api/v1/answers/${answerId}/accept`,
  );
  return res.data.data;
}

export async function updateAnswer(
  answerId: string,
  body: string,
): Promise<Answer> {
  const res = await apiClient.patch<ApiEnvelope<Answer>>(
    `/api/v1/answers/${answerId}`,
    { body },
  );
  return res.data.data;
}

export async function deleteAnswer(answerId: string): Promise<void> {
  await apiClient.delete(`/api/v1/answers/${answerId}`);
}
