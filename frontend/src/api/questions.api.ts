/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { apiClient } from './client';
import type { ApiEnvelope, PaginatedResponse, Question } from '../types';

export interface QuestionFilters {
  cursor?: string;
  limit?: number;
  sort?: 'newest' | 'votes' | 'unanswered';
  search?: string;
}

export async function getQuestions(filters: QuestionFilters = {}): Promise<PaginatedResponse<Question>> {
  const params = new URLSearchParams();
  if (filters.cursor) params.set('cursor', filters.cursor);
  if (filters.limit) params.set('limit', String(filters.limit));
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.search) params.set('search', filters.search);

  const res = await apiClient.get<PaginatedResponse<Question>>(
    `/api/v1/questions?${params.toString()}`,
  );
  return res.data;
}

export async function getQuestion(id: string): Promise<Question> {
  const res = await apiClient.get<ApiEnvelope<Question>>(`/api/v1/questions/${id}`);
  return res.data.data;
}

export async function createQuestion(title: string, body: string): Promise<Question> {
  const res = await apiClient.post<ApiEnvelope<Question>>('/api/v1/questions', {
    title,
    body,
  });
  return res.data.data;
}

export async function updateQuestion(
  id: string,
  data: { title?: string; body?: string },
): Promise<Question> {
  const res = await apiClient.patch<ApiEnvelope<Question>>(`/api/v1/questions/${id}`, data);
  return res.data.data;
}

export async function deleteQuestion(id: string): Promise<void> {
  await apiClient.delete(`/api/v1/questions/${id}`);
}
