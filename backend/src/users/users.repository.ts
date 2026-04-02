/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Inject, Injectable } from '@nestjs/common';
import { eq, and, isNull, sql } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../database/database.module.js';
import type { DatabaseConnection } from '../database/database.module.js';
import { users } from '../database/schema.js';

@Injectable()
export class UsersRepository {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: DatabaseConnection,
  ) {}

  async findById(tenantId: string, userId: string) {
    const [user] = await this.db
      .select({
        id: users.id,
        tenantId: users.tenantId,
        email: users.email,
        displayName: users.displayName,
        reputation: users.reputation,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(
        and(
          eq(users.tenantId, tenantId),
          eq(users.id, userId),
          isNull(users.deletedAt),
        ),
      )
      .limit(1);
    return user ?? null;
  }

  async updateDisplayName(tenantId: string, userId: string, displayName: string) {
    const [updated] = await this.db
      .update(users)
      .set({ displayName, updatedAt: new Date(), updatedBy: userId })
      .where(
        and(
          eq(users.tenantId, tenantId),
          eq(users.id, userId),
          isNull(users.deletedAt),
        ),
      )
      .returning({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        reputation: users.reputation,
      });
    return updated ?? null;
  }

  async adjustReputation(tenantId: string, userId: string, delta: number) {
    await this.db
      .update(users)
      .set({
        reputation: sql`${users.reputation} + ${delta}`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(users.tenantId, tenantId),
          eq(users.id, userId),
          isNull(users.deletedAt),
        ),
      );
  }
}
