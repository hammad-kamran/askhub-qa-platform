/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Award, Calendar, User } from 'lucide-react';
import { getProfile } from '../../api/users.api';

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();

  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ['user', id],
    queryFn: () => getProfile(id!),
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

  if (isError || !profile) {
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

  return (
    <div style={{ maxWidth: '700px' }}>
      <div className="card">
        <div className="card-body" style={{ padding: '2rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              marginBottom: '2rem',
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
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1rem',
            }}
          >
            <div
              style={{
                padding: '1.25rem',
                background: 'var(--color-gray-50)',
                borderRadius: 'var(--radius)',
                textAlign: 'center',
              }}
            >
              <Award
                size={28}
                color="var(--color-warning)"
                style={{ marginBottom: '0.5rem' }}
              />
              <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                {profile.reputation}
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)' }}>
                Reputation
              </div>
            </div>
            <div
              style={{
                padding: '1.25rem',
                background: 'var(--color-gray-50)',
                borderRadius: 'var(--radius)',
                textAlign: 'center',
              }}
            >
              <Calendar
                size={28}
                color="var(--color-primary)"
                style={{ marginBottom: '0.5rem' }}
              />
              <div style={{ fontSize: '1rem', fontWeight: 600 }}>
                {profile.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                    })
                  : 'N/A'}
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-gray-500)' }}>
                Member Since
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
