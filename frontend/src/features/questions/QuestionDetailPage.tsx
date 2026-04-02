/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, MessageSquare, Eye, Clock } from 'lucide-react';
import { getQuestion } from '../../api/questions.api';
import { getAnswers, createAnswer, acceptAnswer } from '../../api/answers.api';
import { VoteButtons } from '../../components/VoteButtons';
import { useAuthStore } from '../../stores/auth.store';
import { profilePath } from '../../routes/paths';
import type { Answer } from '../../types';

const answerSchema = z.object({
  body: z
    .string()
    .min(20, 'Answer must be at least 20 characters')
    .max(50000, 'Answer must be under 50,000 characters'),
});

type AnswerFormData = z.infer<typeof answerSchema>;

export function QuestionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);

  const questionQuery = useQuery({
    queryKey: ['question', id],
    queryFn: () => getQuestion(id!),
    enabled: !!id,
  });

  const answersQuery = useQuery({
    queryKey: ['answers', id],
    queryFn: () => getAnswers(id!),
    enabled: !!id,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AnswerFormData>({
    resolver: zodResolver(answerSchema),
  });

  const answerMutation = useMutation({
    mutationFn: (data: AnswerFormData) => createAnswer(id!, data.body),
    onSuccess: () => {
      reset();
      void queryClient.invalidateQueries({ queryKey: ['answers', id] });
      void queryClient.invalidateQueries({ queryKey: ['question', id] });
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (answerId: string) => acceptAnswer(answerId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['answers', id] });
    },
  });

  if (questionQuery.isLoading) {
    return (
      <div className="text-center" style={{ padding: '3rem 0' }}>
        <span className="spinner" />
        <p className="text-muted mt-2">Loading question...</p>
      </div>
    );
  }

  if (questionQuery.isError || !questionQuery.data) {
    return (
      <div
        role="alert"
        style={{
          background: 'var(--color-danger-light)',
          color: 'var(--color-danger)',
          padding: '1.5rem',
          borderRadius: 'var(--radius)',
          textAlign: 'center',
        }}
      >
        Question not found or failed to load.
      </div>
    );
  }

  const question = questionQuery.data;
  const answers = answersQuery.data ?? [];
  const isAuthor = currentUser?.id === question.authorId;

  return (
    <div style={{ maxWidth: '900px' }}>
      {/* Question Header */}
      <header style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.35, marginBottom: '0.5rem' }}>
          {question.title}
        </h1>
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            fontSize: '0.8125rem',
            color: 'var(--color-gray-500)',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Clock size={14} />
            Asked {new Date(question.createdAt).toLocaleDateString()}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Eye size={14} />
            {question.viewCount} views
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <MessageSquare size={14} />
            {question.answerCount} answers
          </span>
        </div>
      </header>

      {/* Question Body */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-body" style={{ display: 'flex', gap: '1rem' }}>
          <VoteButtons
            targetType="question"
            targetId={question.id}
            voteCount={question.voteCount}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.9375rem',
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {question.body}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '1rem',
                padding: '0.75rem',
                background: 'var(--color-primary-light)',
                borderRadius: 'var(--radius)',
                fontSize: '0.8125rem',
              }}
            >
              <div>
                <div style={{ color: 'var(--color-gray-500)' }}>
                  asked {new Date(question.createdAt).toLocaleDateString()}
                </div>
                <Link
                  to={profilePath(question.authorId)}
                  style={{ fontWeight: 500, color: 'var(--color-primary)' }}
                >
                  {question.authorName}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Answers Section */}
      <section aria-label="Answers">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
          {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
        </h2>

        {answersQuery.isLoading && (
          <div className="text-center" style={{ padding: '2rem 0' }}>
            <span className="spinner" />
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {answers.map((answer: Answer) => (
            <article key={answer.id} className="card">
              <div className="card-body" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <VoteButtons
                    targetType="answer"
                    targetId={answer.id}
                    voteCount={answer.voteCount}
                    questionId={id}
                  />
                  {answer.isAccepted && (
                    <div
                      title="Accepted answer"
                      style={{
                        color: 'var(--color-success)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Check size={28} strokeWidth={3} />
                    </div>
                  )}
                  {isAuthor && !answer.isAccepted && (
                    <button
                      className="btn btn-ghost"
                      onClick={() => acceptMutation.mutate(answer.id)}
                      disabled={acceptMutation.isPending}
                      title="Accept this answer"
                      aria-label="Accept this answer"
                      style={{
                        padding: '0.25rem',
                        color: 'var(--color-gray-400)',
                      }}
                    >
                      <Check size={24} />
                    </button>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '0.9375rem',
                      lineHeight: 1.7,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {answer.body}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      marginTop: '1rem',
                      fontSize: '0.8125rem',
                      color: 'var(--color-gray-500)',
                      gap: '0.5rem',
                    }}
                  >
                    <span>answered {new Date(answer.createdAt).toLocaleDateString()}</span>
                    <Link
                      to={profilePath(answer.authorId)}
                      style={{ fontWeight: 500, color: 'var(--color-primary)' }}
                    >
                      {answer.authorName}
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Answer Form */}
      <section style={{ marginTop: '2rem' }} aria-label="Post your answer">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
          Your Answer
        </h2>
        <form onSubmit={handleSubmit((data) => answerMutation.mutate(data))} noValidate>
          <div className="form-group">
            <label htmlFor="answer-body" className="sr-only">
              Write your answer
            </label>
            <textarea
              id="answer-body"
              className="form-input form-textarea"
              placeholder="Write your answer here... (Markdown supported)"
              rows={8}
              aria-invalid={!!errors.body}
              aria-describedby={errors.body ? 'answer-error' : undefined}
              {...register('body')}
            />
            {errors.body && (
              <span id="answer-error" className="form-error" role="alert">
                {errors.body.message}
              </span>
            )}
          </div>

          {answerMutation.isError && (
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
              Failed to post your answer. Please try again.
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={answerMutation.isPending}
          >
            {answerMutation.isPending ? (
              <span className="spinner" style={{ width: '1rem', height: '1rem' }} />
            ) : (
              'Post Your Answer'
            )}
          </button>
        </form>
      </section>
    </div>
  );
}
