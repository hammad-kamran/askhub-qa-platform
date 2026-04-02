/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Inject, Injectable } from '@nestjs/common';
import { eq, and, isNull, desc, lt, sql, ilike, or } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../database/database.module.js';
import type { DatabaseConnection } from '../database/database.module.js';
import { questions, users } from '../database/schema.js';
import { QuestionFiltersDto } from './dto/question-filters.dto.js';
import type { PaginatedResponse } from '../common/dto/pagination.dto.js';

@Injectable()
export class QuestionsRepository {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: DatabaseConnection,
  ) {}

  async create(
    tenantId: string,
    authorId: string,
    title: string,
    body: string,
  ) {
    const [question] = await this.db
      .insert(questions)
      .values({
        tenantId,
        authorId,
        title,
        body,
        createdBy: authorId,
        updatedBy: authorId,
      })
      .returning();
    return question!;
  }

  async findMany(
    tenantId: string,
    filters: QuestionFiltersDto,
  ): Promise<PaginatedResponse<typeof questions.$inferSelect & { authorName: string }>> {
    const conditions = [
      eq(questions.tenantId, tenantId),
      isNull(questions.deletedAt),
    ];

    if (filters.search) {
      conditions.push(
        or(
          ilike(questions.title, `%${filters.search}%`),
          ilike(questions.body, `%${filters.search}%`),
        )!,
      );
    }

    if (filters.sort === 'unanswered') {
      conditions.push(eq(questions.answerCount, 0));
    }

    if (filters.cursor) {
      conditions.push(lt(questions.createdAt, new Date(filters.cursor)));
    }

    const orderBy =
      filters.sort === 'votes'
        ? [desc(questions.voteCount), desc(questions.createdAt)]
        : [desc(questions.createdAt)];

    const rows = await this.db
      .select({
        id: questions.id,
        tenantId: questions.tenantId,
        authorId: questions.authorId,
        title: questions.title,
        body: questions.body,
        viewCount: questions.viewCount,
        voteCount: questions.voteCount,
        answerCount: questions.answerCount,
        status: questions.status,
        createdAt: questions.createdAt,
        updatedAt: questions.updatedAt,
        deletedAt: questions.deletedAt,
        createdBy: questions.createdBy,
        updatedBy: questions.updatedBy,
        authorName: users.displayName,
      })
      .from(questions)
      .leftJoin(users, eq(questions.authorId, users.id))
      .where(and(...conditions))
      .orderBy(...orderBy)
      .limit(filters.limit + 1);

    const hasMore = rows.length > filters.limit;
    const data = hasMore ? rows.slice(0, filters.limit) : rows;
    const nextCursor =
      hasMore && data.length > 0
        ? data[data.length - 1]!.createdAt.toISOString()
        : null;

    const [countResult] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(questions)
      .where(and(...conditions.filter((_, i) => i !== conditions.length - (filters.cursor ? 1 : 0))));

    return {
      data: data as (typeof questions.$inferSelect & { authorName: string })[],
      pagination: {
        total: countResult?.count ?? 0,
        limit: filters.limit,
        nextCursor,
        hasMore,
      },
    };
  }

  async findById(tenantId: string, questionId: string) {
    const [question] = await this.db
      .select({
        id: questions.id,
        tenantId: questions.tenantId,
        authorId: questions.authorId,
        title: questions.title,
        body: questions.body,
        viewCount: questions.viewCount,
        voteCount: questions.voteCount,
        answerCount: questions.answerCount,
        status: questions.status,
        createdAt: questions.createdAt,
        updatedAt: questions.updatedAt,
        authorName: users.displayName,
      })
      .from(questions)
      .leftJoin(users, eq(questions.authorId, users.id))
      .where(
        and(
          eq(questions.tenantId, tenantId),
          eq(questions.id, questionId),
          isNull(questions.deletedAt),
        ),
      )
      .limit(1);
    return question ?? null;
  }

  async incrementViewCount(tenantId: string, questionId: string) {
    await this.db
      .update(questions)
      .set({ viewCount: sql`${questions.viewCount} + 1` })
      .where(
        and(
          eq(questions.tenantId, tenantId),
          eq(questions.id, questionId),
        ),
      );
  }

  async updateVoteCount(tenantId: string, questionId: string, delta: number) {
    await this.db
      .update(questions)
      .set({
        voteCount: sql`${questions.voteCount} + ${delta}`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(questions.tenantId, tenantId),
          eq(questions.id, questionId),
        ),
      );
  }

  async updateAnswerCount(tenantId: string, questionId: string, delta: number) {
    await this.db
      .update(questions)
      .set({
        answerCount: sql`${questions.answerCount} + ${delta}`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(questions.tenantId, tenantId),
          eq(questions.id, questionId),
        ),
      );
  }

  async update(
    tenantId: string,
    questionId: string,
    authorId: string,
    title?: string,
    body?: string,
  ) {
    const setFields: Record<string, unknown> = {
      updatedAt: new Date(),
      updatedBy: authorId,
    };
    if (title !== undefined) setFields.title = title;
    if (body !== undefined) setFields.body = body;

    const [updated] = await this.db
      .update(questions)
      .set(setFields)
      .where(
        and(
          eq(questions.tenantId, tenantId),
          eq(questions.id, questionId),
          eq(questions.authorId, authorId),
          isNull(questions.deletedAt),
        ),
      )
      .returning();
    return updated ?? null;
  }

  async softDelete(tenantId: string, questionId: string, authorId: string) {
    const [deleted] = await this.db
      .update(questions)
      .set({ deletedAt: new Date(), updatedAt: new Date(), updatedBy: authorId })
      .where(
        and(
          eq(questions.tenantId, tenantId),
          eq(questions.id, questionId),
          eq(questions.authorId, authorId),
          isNull(questions.deletedAt),
        ),
      )
      .returning();
    return deleted ?? null;
  }
}
