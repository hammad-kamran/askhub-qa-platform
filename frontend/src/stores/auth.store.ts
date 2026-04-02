/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { create } from 'zustand';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('qa_user') || 'null'),
  accessToken: localStorage.getItem('qa_access_token'),
  refreshToken: localStorage.getItem('qa_refresh_token'),
  isAuthenticated: !!localStorage.getItem('qa_access_token'),

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('qa_user', JSON.stringify(user));
    localStorage.setItem('qa_access_token', accessToken);
    localStorage.setItem('qa_refresh_token', refreshToken);
    set({ user, accessToken, refreshToken, isAuthenticated: true });
  },

  clearAuth: () => {
    localStorage.removeItem('qa_user');
    localStorage.removeItem('qa_access_token');
    localStorage.removeItem('qa_refresh_token');
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  },

  updateUser: (updates) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    })),
}));
