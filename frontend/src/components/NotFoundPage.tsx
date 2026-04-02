/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Link } from 'react-router-dom';
import { SearchX, Home, ArrowLeft } from 'lucide-react';
import { PATHS } from '../routes/paths';

export function NotFoundPage() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '4rem 1rem',
        minHeight: '50vh',
      }}
    >
      <SearchX size={64} color="var(--color-gray-300)" strokeWidth={1.5} />
      <h1
        style={{
          fontSize: '4rem',
          fontWeight: 800,
          color: 'var(--color-gray-200)',
          lineHeight: 1,
          marginTop: '1rem',
        }}
      >
        404
      </h1>
      <h2
        style={{
          fontSize: '1.5rem',
          fontWeight: 600,
          color: 'var(--color-gray-700)',
          marginTop: '0.5rem',
        }}
      >
        Page not found
      </h2>
      <p
        style={{
          color: 'var(--color-gray-500)',
          fontSize: '0.9375rem',
          marginTop: '0.5rem',
          maxWidth: '400px',
        }}
      >
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
        <button
          className="btn btn-secondary"
          onClick={() => window.history.back()}
          aria-label="Go back"
        >
          <ArrowLeft size={16} /> Go Back
        </button>
        <Link
          to={PATHS.HOME}
          className="btn btn-primary"
          style={{ textDecoration: 'none' }}
        >
          <Home size={16} /> Home
        </Link>
      </div>
    </div>
  );
}
