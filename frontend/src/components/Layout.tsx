/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function Layout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, padding: '2rem 0' }}>
        <div className="container">
          <Outlet />
        </div>
      </main>
      <footer
        style={{
          padding: '1.5rem 0',
          borderTop: '1px solid var(--color-gray-200)',
          textAlign: 'center',
          fontSize: '0.8125rem',
          color: 'var(--color-gray-500)',
        }}
      >
        <div className="container">
          &copy; {new Date().getFullYear()} MindHYVE.ai &mdash; AskHub Q&A Platform
        </div>
      </footer>
    </div>
  );
}
