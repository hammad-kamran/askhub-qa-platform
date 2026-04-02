/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createQuestion } from '../../api/questions.api';
import { questionDetailPath } from '../../routes/paths';

const questionSchema = z.object({
  title: z
    .string()
    .min(10, 'Title must be at least 10 characters')
    .max(500, 'Title must be under 500 characters'),
  body: z
    .string()
    .min(20, 'Body must be at least 20 characters')
    .max(50000, 'Body must be under 50,000 characters'),
});

type QuestionFormData = z.infer<typeof questionSchema>;

export function AskQuestionPage() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: { title: '', body: '' },
  });

  const bodyValue = watch('body');

  const mutation = useMutation({
    mutationFn: (data: QuestionFormData) => createQuestion(data.title, data.body),
    onSuccess: (question) => {
      navigate(questionDetailPath(question.id));
    },
  });

  const onSubmit = (data: QuestionFormData) => mutation.mutate(data);

  return (
    <div style={{ maxWidth: '800px' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1.5rem' }}>
        Ask a Question
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="title" className="form-label">
                Title
              </label>
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)', marginBottom: '0.375rem' }}>
                Be specific and imagine you&apos;re asking another person
              </p>
              <input
                id="title"
                type="text"
                className="form-input"
                placeholder="e.g. How do I use Drizzle ORM with NestJS?"
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? 'title-error' : undefined}
                {...register('title')}
              />
              {errors.title && (
                <span id="title-error" className="form-error" role="alert">
                  {errors.title.message}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="body" className="form-label">
                Body
              </label>
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)', marginBottom: '0.375rem' }}>
                Include all the information someone would need to answer your question.
                Markdown is supported.
              </p>
              <textarea
                id="body"
                className="form-input form-textarea"
                placeholder="Describe your question in detail..."
                rows={12}
                aria-invalid={!!errors.body}
                aria-describedby={errors.body ? 'body-error' : undefined}
                {...register('body')}
              />
              {errors.body && (
                <span id="body-error" className="form-error" role="alert">
                  {errors.body.message}
                </span>
              )}
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--color-gray-400)',
                  textAlign: 'right',
                }}
              >
                {bodyValue.length} / 50,000
              </div>
            </div>
          </div>
        </div>

        {mutation.isError && (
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
            Failed to post your question. Please try again.
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? (
            <span className="spinner" style={{ width: '1rem', height: '1rem' }} />
          ) : (
            'Post Your Question'
          )}
        </button>
      </form>
    </div>
  );
}
