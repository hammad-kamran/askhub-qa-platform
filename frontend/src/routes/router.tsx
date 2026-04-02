/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { createBrowserRouter } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { NotFoundPage } from '../components/NotFoundPage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ForgotPasswordPage } from '../features/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../features/auth/ResetPasswordPage';
import { ProfilePage } from '../features/auth/ProfilePage';
import { QuestionFeedPage } from '../features/questions/QuestionFeedPage';
import { AskQuestionPage } from '../features/questions/AskQuestionPage';
import { QuestionDetailPage } from '../features/questions/QuestionDetailPage';
import { PATHS } from './paths';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: PATHS.HOME,
        element: (
          <ProtectedRoute>
            <QuestionFeedPage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.LOGIN,
        element: <LoginPage />,
      },
      {
        path: PATHS.REGISTER,
        element: <RegisterPage />,
      },
      {
        path: PATHS.FORGOT_PASSWORD,
        element: <ForgotPasswordPage />,
      },
      {
        path: PATHS.RESET_PASSWORD,
        element: <ResetPasswordPage />,
      },
      {
        path: PATHS.ASK_QUESTION,
        element: (
          <ProtectedRoute>
            <AskQuestionPage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.QUESTION_DETAIL,
        element: (
          <ProtectedRoute>
            <QuestionDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: PATHS.PROFILE,
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
