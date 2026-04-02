/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Inject, Injectable } from '@nestjs/common';
import { eq, and, isNull, desc, sql } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../database/database.module.js';
import type { DatabaseConnection } from '../database/database.module.js';
import { answers, questions, users } from '../database/schema.js';

@Injectable()
export class AnswersRepository {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: DatabaseConnection,
  ) {}

  async create(tenantId: string, questionId: string, authorId: string, body: string) {
    const [answer] = await this.db
      .insert(answers)
      .values({
        tenantId,
        questionId,
        authorId,
        body,
        createdBy: authorId,
        updatedBy: authorId,
      })
      .returning();
    return answer!;
  }

  async findByQuestionId(tenantId: string, questionId: string) {
    return this.db
      .select({
        id: answers.id,
        tenantId: answers.tenantId,
        questionId: answers.questionId,
        authorId: answers.authorId,
        body: answers.body,
        voteCount: answers.voteCount,
        isAccepted: answers.isAccepted,
        createdAt: answers.createdAt,
        updatedAt: answers.updatedAt,
        authorName: users.displayName,
      })
      .from(answers)
      .leftJoin(users, eq(answers.authorId, users.id))
      .where(
        and(
          eq(answers.tenantId, tenantId),
          eq(answers.questionId, questionId),
          isNull(answers.deletedAt),
        ),
      )
      .orderBy(desc(answers.isAccepted), desc(answers.voteCount), desc(answers.createdAt));
  }

  async findById(tenantId: string, answerId: string) {
    const [answer] = await this.db
      .select()
      .from(answers)
      .where(
        and(
          eq(answers.tenantId, tenantId),
          eq(answers.id, answerId),
          isNull(answers.deletedAt),
        ),
      )
      .limit(1);
    return answer ?? null;
  }

  async markAccepted(tenantId: string, answerId: string) {
    const [updated] = await this.db
      .update(answers)
      .set({ isAccepted: true, updatedAt: new Date() })
      .where(
        and(
          eq(answers.tenantId, tenantId),
          eq(answers.id, answerId),
        ),
      )
      .returning();
    return updated ?? null;
  }

  async unacceptByQuestion(tenantId: string, questionId: string) {
    await this.db
      .update(answers)
      .set({ isAccepted: false, updatedAt: new Date() })
      .where(
        and(
          eq(answers.tenantId, tenantId),
          eq(answers.questionId, questionId),
          eq(answers.isAccepted, true),
        ),
      );
  }

  async updateVoteCount(tenantId: string, answerId: string, delta: number) {
    await this.db
      .update(answers)
      .set({
        voteCount: sql`${answers.voteCount} + ${delta}`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(answers.tenantId, tenantId),
          eq(answers.id, answerId),
        ),
      );
  }

  async update(tenantId: string, answerId: string, authorId: string, body: string) {
    const [updated] = await this.db
      .update(answers)
      .set({
        body,
        updatedAt: new Date(),
        updatedBy: authorId,
      })
      .where(
        and(
          eq(answers.tenantId, tenantId),
          eq(answers.id, answerId),
          eq(answers.authorId, authorId),
          isNull(answers.deletedAt),
        ),
      )
      .returning();
    return updated ?? null;
  }

  async softDelete(tenantId: string, answerId: string, authorId: string) {
    const [deleted] = await this.db
      .update(answers)
      .set({ deletedAt: new Date(), updatedAt: new Date(), updatedBy: authorId })
      .where(
        and(
          eq(answers.tenantId, tenantId),
          eq(answers.id, answerId),
          eq(answers.authorId, authorId),
          isNull(answers.deletedAt),
        ),
      )
      .returning();

    if (deleted) {
      await this.db
        .update(questions)
        .set({
          answerCount: sql`${questions.answerCount} - 1`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(questions.tenantId, tenantId),
            eq(questions.id, deleted.questionId),
          ),
        );
    }

    return deleted ?? null;
  }
}
