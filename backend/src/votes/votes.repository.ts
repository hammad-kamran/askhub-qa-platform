/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Inject, Injectable } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../database/database.module.js';
import type { DatabaseConnection } from '../database/database.module.js';
import { votes } from '../database/schema.js';

@Injectable()
export class VotesRepository {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: DatabaseConnection,
  ) {}

  async findExisting(tenantId: string, userId: string, targetType: string, targetId: string) {
    const [vote] = await this.db
      .select()
      .from(votes)
      .where(
        and(
          eq(votes.tenantId, tenantId),
          eq(votes.userId, userId),
          eq(votes.targetType, targetType),
          eq(votes.targetId, targetId),
        ),
      )
      .limit(1);
    return vote ?? null;
  }

  async create(tenantId: string, userId: string, targetType: string, targetId: string, value: number) {
    const [vote] = await this.db
      .insert(votes)
      .values({ tenantId, userId, targetType, targetId, value })
      .returning();
    return vote!;
  }

  async update(tenantId: string, voteId: string, value: number) {
    const [updated] = await this.db
      .update(votes)
      .set({ value })
      .where(
        and(
          eq(votes.tenantId, tenantId),
          eq(votes.id, voteId),
        ),
      )
      .returning();
    return updated ?? null;
  }

  async delete(tenantId: string, voteId: string) {
    await this.db
      .delete(votes)
      .where(
        and(
          eq(votes.tenantId, tenantId),
          eq(votes.id, voteId),
        ),
      );
  }
}
