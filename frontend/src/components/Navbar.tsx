/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Link, useNavigate } from 'react-router-dom';
import { MessageCircleQuestion, LogOut, User, PenLine } from 'lucide-react';
import { useAuthStore } from '../stores/auth.store';
import { PATHS, profilePath } from '../routes/paths';

export function Navbar() {
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    navigate(PATHS.LOGIN);
  };

  return (
    <nav
      style={{
        background: 'white',
        borderBottom: '1px solid var(--color-gray-200)',
        padding: '0 1rem',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
      aria-label="Main navigation"
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px',
        }}
      >
        <Link
          to={PATHS.HOME}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 700,
            fontSize: '1.25rem',
            color: 'var(--color-gray-900)',
            textDecoration: 'none',
          }}
          aria-label="Go to home page"
        >
          <MessageCircleQuestion size={28} color="var(--color-primary)" />
          AskHub
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {isAuthenticated ? (
            <>
              <Link to={PATHS.ASK_QUESTION} className="btn btn-primary">
                <PenLine size={16} />
                Ask Question
              </Link>
              <Link
                to={profilePath(user?.id ?? '')}
                className="btn btn-ghost"
                style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
              >
                <User size={16} />
                {user?.displayName}
              </Link>
              <button
                className="btn btn-ghost"
                onClick={handleLogout}
                aria-label="Log out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to={PATHS.LOGIN} className="btn btn-secondary">
                Log In
              </Link>
              <Link to={PATHS.REGISTER} className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
