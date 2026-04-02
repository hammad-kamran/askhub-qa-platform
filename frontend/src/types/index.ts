/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

export interface User {
  id: string;
  email: string;
  displayName: string;
  reputation: number;
  createdAt?: string;
}

export interface Question {
  id: string;
  tenantId: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  viewCount: number;
  voteCount: number;
  answerCount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  id: string;
  tenantId: string;
  questionId: string;
  authorId: string;
  authorName: string;
  body: string;
  voteCount: number;
  isAccepted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Vote {
  id: string;
  tenantId: string;
  userId: string;
  targetType: 'question' | 'answer';
  targetId: string;
  value: number;
  createdAt: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: TokenPair;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    nextCursor: string | null;
    hasMore: boolean;
  };
}

export interface ApiEnvelope<T> {
  data: T;
}

export interface VoteResult {
  action: 'created' | 'changed' | 'removed';
  vote: Vote | null;
}
