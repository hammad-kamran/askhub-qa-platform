/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Award, Calendar, User, MessageSquare, HelpCircle, Check, ChevronUp } from 'lucide-react';
import { getUserActivity } from '../../api/users.api';
import { questionDetailPath } from '../../routes/paths';

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['user-activity', id],
    queryFn: () => getUserActivity(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="text-center" style={{ padding: '3rem 0' }}>
        <span className="spinner" />
        <p className="text-muted mt-2">Loading profile...</p>
      </div>
    );
  }

  if (isError || !data) {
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
        User not found.
      </div>
    );
  }

  const { user: profile, stats, questions, answers } = data;

  return (
    <div style={{ maxWidth: '800px' }}>
      {/* Profile Header */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-body" style={{ padding: '2rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              marginBottom: '1.5rem',
            }}
          >
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: 'var(--color-primary-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <User size={36} color="var(--color-primary)" />
            </div>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                {profile.displayName}
              </h1>
              <p style={{ color: 'var(--color-gray-500)', fontSize: '0.875rem' }}>
                {profile.email}
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '0.75rem',
            }}
          >
            <StatCard
              icon={<Award size={24} color="var(--color-warning)" />}
              value={String(profile.reputation)}
              label="Reputation"
            />
            <StatCard
              icon={<HelpCircle size={24} color="var(--color-primary)" />}
              value={String(stats.questionCount)}
              label="Questions"
            />
            <StatCard
              icon={<MessageSquare size={24} color="var(--color-success)" />}
              value={String(stats.answerCount)}
              label="Answers"
            />
            <StatCard
              icon={<Calendar size={24} color="var(--color-gray-500)" />}
              value={
                profile.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'N/A'
              }
              label="Member since"
            />
          </div>
        </div>
      </div>

      {/* Questions */}
      <section style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.75rem' }}>
          Questions Asked
        </h2>
        {questions.length === 0 ? (
          <div
            className="card"
            style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-gray-500)', fontSize: '0.875rem' }}
          >
            No questions asked yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {questions.map((q) => (
              <Link
                key={q.id}
                to={questionDetailPath(q.id)}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.875rem 1rem',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'box-shadow 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.boxShadow = 'var(--shadow-md)')}
                onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'var(--shadow-sm)')}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    minWidth: '45px',
                    color: q.voteCount > 0 ? 'var(--color-success)' : 'var(--color-gray-500)',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                  }}
                >
                  <ChevronUp size={14} /> {q.voteCount}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    minWidth: '45px',
                    color: q.answerCount > 0 ? 'var(--color-success)' : 'var(--color-gray-400)',
                    fontSize: '0.8125rem',
                  }}
                >
                  <MessageSquare size={14} /> {q.answerCount}
                </div>
                <span
                  style={{
                    flex: 1,
                    fontSize: '0.9375rem',
                    color: 'var(--color-primary)',
                    fontWeight: 500,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {q.title}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', flexShrink: 0 }}>
                  {new Date(q.createdAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Answers */}
      <section>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.75rem' }}>
          Answers Posted
        </h2>
        {answers.length === 0 ? (
          <div
            className="card"
            style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-gray-500)', fontSize: '0.875rem' }}
          >
            No answers posted yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {answers.map((a) => (
              <Link
                key={a.id}
                to={questionDetailPath(a.questionId)}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.875rem 1rem',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'box-shadow 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.boxShadow = 'var(--shadow-md)')}
                onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'var(--shadow-sm)')}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    minWidth: '45px',
                    color: a.voteCount > 0 ? 'var(--color-success)' : 'var(--color-gray-500)',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                  }}
                >
                  <ChevronUp size={14} /> {a.voteCount}
                </div>
                {a.isAccepted && (
                  <Check size={16} color="var(--color-success)" strokeWidth={3} style={{ flexShrink: 0 }} />
                )}
                <span
                  style={{
                    flex: 1,
                    fontSize: '0.9375rem',
                    color: 'var(--color-primary)',
                    fontWeight: 500,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {a.questionTitle}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', flexShrink: 0 }}>
                  {new Date(a.createdAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div
      style={{
        padding: '1rem',
        background: 'var(--color-gray-50)',
        borderRadius: 'var(--radius)',
        textAlign: 'center',
      }}
    >
      <div style={{ marginBottom: '0.375rem', display: 'flex', justifyContent: 'center' }}>{icon}</div>
      <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{value}</div>
      <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)' }}>{label}</div>
    </div>
  );
}
