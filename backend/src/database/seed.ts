/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { sql } from 'drizzle-orm';
import * as schema from './schema.js';

export async function initializeDatabase(dataDir: string): Promise<void> {
  const client = new PGlite({ dataDir });
  const db = drizzle({ client, schema });

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      tenant_id UUID NOT NULL,
      email VARCHAR(255) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      display_name VARCHAR(100) NOT NULL,
      reputation INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMPTZ,
      created_by UUID,
      updated_by UUID
    )
  `);

  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id)`);
  await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_tenant_email ON users(tenant_id, email)`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS questions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      tenant_id UUID NOT NULL,
      author_id UUID NOT NULL REFERENCES users(id),
      title VARCHAR(500) NOT NULL,
      body TEXT NOT NULL,
      view_count INTEGER NOT NULL DEFAULT 0,
      vote_count INTEGER NOT NULL DEFAULT 0,
      answer_count INTEGER NOT NULL DEFAULT 0,
      status VARCHAR(20) NOT NULL DEFAULT 'open',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMPTZ,
      created_by UUID,
      updated_by UUID
    )
  `);

  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_questions_tenant ON questions(tenant_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_questions_tenant_created ON questions(tenant_id, created_at)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_questions_tenant_votes ON questions(tenant_id, vote_count)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_questions_author ON questions(tenant_id, author_id)`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS answers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      tenant_id UUID NOT NULL,
      question_id UUID NOT NULL REFERENCES questions(id),
      author_id UUID NOT NULL REFERENCES users(id),
      body TEXT NOT NULL,
      vote_count INTEGER NOT NULL DEFAULT 0,
      is_accepted BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMPTZ,
      created_by UUID,
      updated_by UUID
    )
  `);

  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_answers_tenant ON answers(tenant_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_answers_question ON answers(tenant_id, question_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_answers_author ON answers(tenant_id, author_id)`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS votes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      tenant_id UUID NOT NULL,
      user_id UUID NOT NULL REFERENCES users(id),
      target_type VARCHAR(20) NOT NULL,
      target_id UUID NOT NULL,
      value INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_votes_tenant ON votes(tenant_id)`);
  await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS idx_votes_unique ON votes(tenant_id, user_id, target_type, target_id)`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      tenant_id UUID NOT NULL,
      user_id UUID NOT NULL REFERENCES users(id),
      token VARCHAR(255) NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_prt_token ON password_reset_tokens(token)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_prt_tenant ON password_reset_tokens(tenant_id)`);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      tenant_id UUID NOT NULL,
      user_id UUID,
      action VARCHAR(50) NOT NULL,
      resource_type VARCHAR(50) NOT NULL,
      resource_id UUID,
      metadata JSONB,
      correlation_id UUID,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_audit_tenant ON audit_logs(tenant_id)`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_audit_tenant_resource ON audit_logs(tenant_id, resource_type, resource_id)`);

  await client.close();
}
