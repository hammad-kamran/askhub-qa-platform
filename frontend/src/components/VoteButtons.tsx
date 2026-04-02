/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { ChevronUp, ChevronDown } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { vote as voteApi } from '../api/votes.api';

interface VoteButtonsProps {
  targetType: 'question' | 'answer';
  targetId: string;
  voteCount: number;
  questionId?: string;
}

export function VoteButtons({ targetType, targetId, voteCount, questionId }: VoteButtonsProps) {
  const queryClient = useQueryClient();

  const voteMutation = useMutation({
    mutationFn: (value: 1 | -1) => voteApi(targetType, targetId, value),
    onSuccess: () => {
      toast.success('Vote recorded!');
      if (targetType === 'question') {
        void queryClient.invalidateQueries({ queryKey: ['questions'] });
        void queryClient.invalidateQueries({ queryKey: ['question', targetId] });
      } else {
        void queryClient.invalidateQueries({ queryKey: ['answers', questionId] });
      }
    },
    onError: () => {
      toast.error('Failed to vote.');
    },
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.25rem',
        minWidth: '44px',
      }}
    >
      <button
        className="btn btn-ghost"
        onClick={() => voteMutation.mutate(1)}
        disabled={voteMutation.isPending}
        aria-label={`Upvote ${targetType}`}
        style={{ padding: '0.25rem', borderRadius: '50%' }}
      >
        <ChevronUp size={24} />
      </button>
      <span
        style={{
          fontSize: '1.125rem',
          fontWeight: 600,
          color: voteCount > 0
            ? 'var(--color-success)'
            : voteCount < 0
              ? 'var(--color-danger)'
              : 'var(--color-gray-600)',
        }}
        aria-label={`${voteCount} votes`}
      >
        {voteCount}
      </span>
      <button
        className="btn btn-ghost"
        onClick={() => voteMutation.mutate(-1)}
        disabled={voteMutation.isPending}
        aria-label={`Downvote ${targetType}`}
        style={{ padding: '0.25rem', borderRadius: '50%' }}
      >
        <ChevronDown size={24} />
      </button>
    </div>
  );
}
