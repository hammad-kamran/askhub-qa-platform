/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import {
  Search,
  MessageSquare,
  Eye,
  ChevronUp,
  HelpCircle,
  SearchX,
  Sparkles,
  PenLine,
} from 'lucide-react';
import { getQuestions, type QuestionFilters } from '../../api/questions.api';
import { questionDetailPath, PATHS } from '../../routes/paths';
import type { Question } from '../../types';

type SortOption = 'newest' | 'votes' | 'unanswered';

const AVATAR_COLORS = [
  '#4f46e5', '#7c3aed', '#2563eb', '#0891b2',
  '#059669', '#d97706', '#dc2626', '#be185d',
];

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]!;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function QuestionFeedPage() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('newest');
  const [searchInput, setSearchInput] = useState('');

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError } =
    useInfiniteQuery({
      queryKey: ['questions', sort, search],
      queryFn: ({ pageParam }: { pageParam: string | undefined }) => {
        const filters: QuestionFilters = { sort, limit: 20 };
        if (pageParam) filters.cursor = pageParam;
        if (search) filters.search = search;
        return getQuestions(filters);
      },
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (lastPage) =>
        lastPage.pagination.hasMore ? (lastPage.pagination.nextCursor ?? undefined) : undefined,
    });

  const questions = data?.pages.flatMap((p) => p.data) ?? [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
  };

  const sortButtons: { label: string; value: SortOption }[] = [
    { label: 'Newest', value: 'newest' },
    { label: 'Top Voted', value: 'votes' },
    { label: 'Unanswered', value: 'unanswered' },
  ];

  return (
    <div>
      {/* Hero Banner */}
      <div
        style={{
          background: 'var(--gradient-hero)',
          borderRadius: 'var(--radius-lg)',
          padding: '2rem 2.5rem',
          marginBottom: '2rem',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', right: '-20px', top: '-20px', opacity: 0.08 }}>
          <Sparkles size={200} />
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              marginBottom: '0.375rem',
            }}
          >
            Got a question?
          </h1>
          <p style={{ opacity: 0.85, fontSize: '0.9375rem', maxWidth: '400px' }}>
            Get answers from the community. Share your knowledge and help others.
          </p>
        </div>
        <Link
          to={PATHS.ASK_QUESTION}
          className="btn"
          style={{
            background: 'white',
            color: 'var(--color-primary)',
            fontWeight: 700,
            borderRadius: '9999px',
            padding: '0.75rem 1.5rem',
            boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
            textDecoration: 'none',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <PenLine size={18} />
          Ask a Question
        </Link>
      </div>

      {/* Search + Sort */}
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <form
          onSubmit={handleSearch}
          style={{ display: 'flex', gap: '0.5rem', flex: 1, minWidth: '250px' }}
          role="search"
        >
          <label htmlFor="search-input" className="sr-only">
            Search questions
          </label>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '0.875rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-gray-400)',
              }}
            />
            <input
              id="search-input"
              type="search"
              className="form-input"
              placeholder="Search questions..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ paddingLeft: '2.5rem', width: '100%', borderRadius: '9999px' }}
            />
          </div>
          <button type="submit" className="btn btn-secondary" style={{ borderRadius: '9999px' }}>
            Search
          </button>
        </form>

        <div className="sort-tabs" role="group" aria-label="Sort questions">
          {sortButtons.map((btn) => (
            <button
              key={btn.value}
              className="sort-tab"
              onClick={() => setSort(btn.value)}
              aria-pressed={sort === btn.value}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center', minWidth: '60px' }}>
                <div className="skeleton" style={{ width: '48px', height: '20px', borderRadius: '9999px' }} />
                <div className="skeleton" style={{ width: '48px', height: '20px', borderRadius: '9999px' }} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div className="skeleton skeleton-line-lg" style={{ width: '70%' }} />
                <div className="skeleton skeleton-line" style={{ width: '100%' }} />
                <div className="skeleton skeleton-line" style={{ width: '40%' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {isError && (
        <div
          role="alert"
          style={{
            background: 'var(--color-danger-light)',
            color: 'var(--color-danger)',
            padding: '1rem',
            borderRadius: 'var(--radius)',
            textAlign: 'center',
          }}
        >
          Failed to load questions. Please try again.
        </div>
      )}

      {!isLoading && questions.length === 0 && (
        <div
          className="card"
          style={{
            textAlign: 'center',
            padding: '3rem 1rem',
            color: 'var(--color-gray-500)',
          }}
        >
          {search ? (
            <>
              <SearchX size={44} color="var(--color-gray-300)" style={{ margin: '0 auto 0.75rem' }} />
              <p style={{ fontSize: '1.0625rem', fontWeight: 600 }}>No results found</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Try a different search term or clear the filter.
              </p>
            </>
          ) : (
            <>
              <HelpCircle size={44} color="var(--color-gray-300)" style={{ margin: '0 auto 0.75rem' }} />
              <p style={{ fontSize: '1.0625rem', fontWeight: 600 }}>No questions yet</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                Be the first to ask a question!
              </p>
            </>
          )}
        </div>
      )}

      {/* Question Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {questions.map((q: Question) => (
          <QuestionCard key={q.id} question={q} />
        ))}
      </div>

      {hasNextPage && (
        <div className="text-center" style={{ marginTop: '1.5rem' }}>
          <button
            className="btn btn-secondary"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            style={{ borderRadius: '9999px' }}
          >
            {isFetchingNextPage ? (
              <span className="spinner" style={{ width: '1rem', height: '1rem' }} />
            ) : (
              'Load More'
            )}
          </button>
        </div>
      )}
    </div>
  );
}

function QuestionCard({ question }: { question: Question }) {
  const timeAgo = getTimeAgo(question.createdAt);
  const hasAnswers = question.answerCount > 0;
  const hasVotes = question.voteCount > 0;
  const avatarColor = getAvatarColor(question.authorName);

  return (
    <Link
      to={questionDetailPath(question.id)}
      style={{ textDecoration: 'none', color: 'inherit' }}
    >
      <article
        className="card"
        style={{
          display: 'flex',
          gap: '1rem',
          padding: '1.25rem 1.5rem',
          borderLeft: `3px solid ${hasAnswers ? 'var(--color-success)' : 'var(--color-gray-200)'}`,
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = 'var(--shadow-md)';
          e.currentTarget.style.transform = 'translateY(-1px)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        {/* Stat Pills */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.375rem',
            minWidth: '62px',
            paddingTop: '0.125rem',
          }}
        >
          <span className={`stat-pill stat-pill-votes ${hasVotes ? 'positive' : ''}`}>
            <ChevronUp size={12} /> {question.voteCount}
          </span>
          <span className={`stat-pill stat-pill-answers ${hasAnswers ? 'has-answers' : ''}`}>
            <MessageSquare size={11} /> {question.answerCount}
          </span>
          <span className="stat-pill stat-pill-views">
            <Eye size={11} /> {question.viewCount}
          </span>
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2
            style={{
              fontSize: '1.0625rem',
              fontWeight: 600,
              color: 'var(--color-gray-900)',
              marginBottom: '0.25rem',
              lineHeight: 1.4,
              letterSpacing: '-0.01em',
            }}
          >
            {question.title}
          </h2>
          <p
            style={{
              fontSize: '0.8125rem',
              color: 'var(--color-gray-500)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              lineHeight: 1.5,
            }}
          >
            {question.body}
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '0.625rem',
              fontSize: '0.75rem',
              color: 'var(--color-gray-500)',
            }}
          >
            <div
              className="avatar"
              style={{
                width: '22px',
                height: '22px',
                fontSize: '0.5625rem',
                background: avatarColor,
                color: 'white',
              }}
            >
              {getInitials(question.authorName)}
            </div>
            <span style={{ fontWeight: 500, color: 'var(--color-gray-700)' }}>
              {question.authorName}
            </span>
            <span style={{ color: 'var(--color-gray-300)' }}>&middot;</span>
            <time>{timeAgo}</time>
          </div>
        </div>
      </article>
    </Link>
  );
}

function getTimeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffSec = Math.floor((now - then) / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(dateStr).toLocaleDateString();
}
