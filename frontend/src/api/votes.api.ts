/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { apiClient } from './client';
import type { ApiEnvelope, VoteResult } from '../types';

export async function vote(
  targetType: 'question' | 'answer',
  targetId: string,
  value: 1 | -1,
): Promise<VoteResult> {
  const res = await apiClient.post<ApiEnvelope<VoteResult>>('/api/v1/votes', {
    targetType,
    targetId,
    value,
  });
  return res.data.data;
}
