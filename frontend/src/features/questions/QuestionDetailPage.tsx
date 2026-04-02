/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, MessageSquare, Eye, Clock, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getQuestion, updateQuestion, deleteQuestion } from '../../api/questions.api';
import { getAnswers, createAnswer, acceptAnswer, updateAnswer, deleteAnswer } from '../../api/answers.api';
import { VoteButtons } from '../../components/VoteButtons';
import { MarkdownRenderer } from '../../components/MarkdownRenderer';
import { useAuthStore } from '../../stores/auth.store';
import { profilePath, PATHS } from '../../routes/paths';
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
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);

  const [editingQuestion, setEditingQuestion] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editingAnswerId, setEditingAnswerId] = useState<string | null>(null);
  const [editAnswerBody, setEditAnswerBody] = useState('');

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
      toast.success('Answer posted!');
      reset();
      void queryClient.invalidateQueries({ queryKey: ['answers', id] });
      void queryClient.invalidateQueries({ queryKey: ['question', id] });
    },
    onError: () => {
      toast.error('Failed to post answer.');
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (answerId: string) => acceptAnswer(answerId),
    onSuccess: () => {
      toast.success('Answer accepted!');
      void queryClient.invalidateQueries({ queryKey: ['answers', id] });
    },
  });

  const updateQuestionMutation = useMutation({
    mutationFn: () => updateQuestion(id!, { title: editTitle, body: editBody }),
    onSuccess: () => {
      toast.success('Question updated!');
      setEditingQuestion(false);
      void queryClient.invalidateQueries({ queryKey: ['question', id] });
      void queryClient.invalidateQueries({ queryKey: ['questions'] });
    },
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: () => deleteQuestion(id!),
    onSuccess: () => {
      toast.success('Question deleted.');
      void queryClient.invalidateQueries({ queryKey: ['questions'] });
      navigate(PATHS.HOME);
    },
  });

  const updateAnswerMutation = useMutation({
    mutationFn: (answerId: string) => updateAnswer(answerId, editAnswerBody),
    onSuccess: () => {
      toast.success('Answer updated!');
      setEditingAnswerId(null);
      void queryClient.invalidateQueries({ queryKey: ['answers', id] });
    },
  });

  const deleteAnswerMutation = useMutation({
    mutationFn: (answerId: string) => deleteAnswer(answerId),
    onSuccess: () => {
      toast.success('Answer deleted.');
      void queryClient.invalidateQueries({ queryKey: ['answers', id] });
      void queryClient.invalidateQueries({ queryKey: ['question', id] });
    },
  });

  const startEditQuestion = () => {
    if (questionQuery.data) {
      setEditTitle(questionQuery.data.title);
      setEditBody(questionQuery.data.body);
      setEditingQuestion(true);
    }
  };

  const startEditAnswer = (answer: Answer) => {
    setEditAnswerBody(answer.body);
    setEditingAnswerId(answer.id);
  };

  const handleDeleteQuestion = () => {
    if (window.confirm('Are you sure you want to delete this question? This cannot be undone.')) {
      deleteQuestionMutation.mutate();
    }
  };

  const handleDeleteAnswer = (answerId: string) => {
    if (window.confirm('Are you sure you want to delete this answer?')) {
      deleteAnswerMutation.mutate(answerId);
    }
  };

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
  const isQuestionAuthor = currentUser?.id === question.authorId;

  return (
    <div style={{ maxWidth: '900px' }}>
      {/* Question Header */}
      <header style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.35, marginBottom: '0.5rem', flex: 1 }}>
            {question.title}
          </h1>
          {isQuestionAuthor && !editingQuestion && (
            <div style={{ display: 'flex', gap: '0.25rem', flexShrink: 0 }}>
              <button
                className="btn btn-ghost"
                onClick={startEditQuestion}
                aria-label="Edit question"
                style={{ padding: '0.375rem' }}
              >
                <Pencil size={16} />
              </button>
              <button
                className="btn btn-ghost"
                onClick={handleDeleteQuestion}
                disabled={deleteQuestionMutation.isPending}
                aria-label="Delete question"
                style={{ padding: '0.375rem', color: 'var(--color-danger)' }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>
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
            {editingQuestion ? (
              <div>
                <div className="form-group">
                  <label htmlFor="edit-title" className="form-label">Title</label>
                  <input
                    id="edit-title"
                    type="text"
                    className="form-input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit-body" className="form-label">Body (Markdown supported)</label>
                  <textarea
                    id="edit-body"
                    className="form-input form-textarea"
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                    rows={10}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => updateQuestionMutation.mutate()}
                    disabled={updateQuestionMutation.isPending}
                  >
                    {updateQuestionMutation.isPending ? (
                      <span className="spinner" style={{ width: '1rem', height: '1rem' }} />
                    ) : (
                      'Save Changes'
                    )}
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setEditingQuestion(false)}
                  >
                    <X size={16} /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <MarkdownRenderer content={question.body} />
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
              </>
            )}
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

        {!answersQuery.isLoading && answers.length === 0 && (
          <div
            className="card"
            style={{
              textAlign: 'center',
              padding: '2.5rem 1rem',
              color: 'var(--color-gray-500)',
            }}
          >
            <MessageSquare size={36} color="var(--color-gray-300)" style={{ margin: '0 auto 0.75rem' }} />
            <p style={{ fontSize: '1rem', fontWeight: 500 }}>No answers yet</p>
            <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
              Be the first to answer this question!
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {answers.map((answer: Answer) => {
            const isAnswerAuthor = currentUser?.id === answer.authorId;
            const isEditing = editingAnswerId === answer.id;

            return (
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
                    {isQuestionAuthor && !answer.isAccepted && (
                      <button
                        className="btn btn-ghost"
                        onClick={() => acceptMutation.mutate(answer.id)}
                        disabled={acceptMutation.isPending}
                        title="Accept this answer"
                        aria-label="Accept this answer"
                        style={{ padding: '0.25rem', color: 'var(--color-gray-400)' }}
                      >
                        <Check size={24} />
                      </button>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {isEditing ? (
                      <div>
                        <div className="form-group">
                          <label htmlFor={`edit-answer-${answer.id}`} className="form-label">
                            Edit your answer (Markdown supported)
                          </label>
                          <textarea
                            id={`edit-answer-${answer.id}`}
                            className="form-input form-textarea"
                            value={editAnswerBody}
                            onChange={(e) => setEditAnswerBody(e.target.value)}
                            rows={8}
                          />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            className="btn btn-primary"
                            onClick={() => updateAnswerMutation.mutate(answer.id)}
                            disabled={updateAnswerMutation.isPending}
                          >
                            {updateAnswerMutation.isPending ? (
                              <span className="spinner" style={{ width: '1rem', height: '1rem' }} />
                            ) : (
                              'Save Changes'
                            )}
                          </button>
                          <button
                            className="btn btn-secondary"
                            onClick={() => setEditingAnswerId(null)}
                          >
                            <X size={16} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <MarkdownRenderer content={answer.body} />
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginTop: '1rem',
                            fontSize: '0.8125rem',
                            color: 'var(--color-gray-500)',
                          }}
                        >
                          {isAnswerAuthor && (
                            <div style={{ display: 'flex', gap: '0.25rem' }}>
                              <button
                                className="btn btn-ghost"
                                onClick={() => startEditAnswer(answer)}
                                aria-label="Edit answer"
                                style={{ padding: '0.25rem', fontSize: '0.8125rem' }}
                              >
                                <Pencil size={14} /> Edit
                              </button>
                              <button
                                className="btn btn-ghost"
                                onClick={() => handleDeleteAnswer(answer.id)}
                                disabled={deleteAnswerMutation.isPending}
                                aria-label="Delete answer"
                                style={{ padding: '0.25rem', fontSize: '0.8125rem', color: 'var(--color-danger)' }}
                              >
                                <Trash2 size={14} /> Delete
                              </button>
                            </div>
                          )}
                          <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                            <span>answered {new Date(answer.createdAt).toLocaleDateString()}</span>
                            <Link
                              to={profilePath(answer.authorId)}
                              style={{ fontWeight: 500, color: 'var(--color-primary)' }}
                            >
                              {answer.authorName}
                            </Link>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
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
