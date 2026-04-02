/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { VotesRepository } from './votes.repository.js';
import { QuestionsRepository } from '../questions/questions.repository.js';
import { AnswersRepository } from '../answers/answers.repository.js';
import { UsersRepository } from '../users/users.repository.js';
import { AuditService } from '../common/services/audit.service.js';
import { CreateVoteDto } from './dto/create-vote.dto.js';

const UPVOTE_REP = 10;
const DOWNVOTE_REP = -2;

@Injectable()
export class VotesService {
  constructor(
    private readonly votesRepository: VotesRepository,
    private readonly questionsRepository: QuestionsRepository,
    private readonly answersRepository: AnswersRepository,
    private readonly usersRepository: UsersRepository,
    private readonly auditService: AuditService,
  ) {}

  async vote(tenantId: string, userId: string, dto: CreateVoteDto) {
    const targetAuthorId = await this.getTargetAuthorId(tenantId, dto.targetType, dto.targetId);

    if (targetAuthorId === userId) {
      throw new BadRequestException('Cannot vote on your own content');
    }

    const existing = await this.votesRepository.findExisting(
      tenantId,
      userId,
      dto.targetType,
      dto.targetId,
    );

    if (existing) {
      if (existing.value === dto.value) {
        await this.votesRepository.delete(tenantId, existing.id);
        await this.updateTargetVoteCount(tenantId, dto.targetType, dto.targetId, -dto.value);
        await this.adjustReputation(tenantId, targetAuthorId, dto.value === 1 ? -UPVOTE_REP : -DOWNVOTE_REP);
        return { action: 'removed', vote: null };
      }

      await this.votesRepository.update(tenantId, existing.id, dto.value);
      const delta = dto.value - existing.value;
      await this.updateTargetVoteCount(tenantId, dto.targetType, dto.targetId, delta);
      const repDelta = dto.value === 1 ? UPVOTE_REP - DOWNVOTE_REP : DOWNVOTE_REP - UPVOTE_REP;
      await this.adjustReputation(tenantId, targetAuthorId, repDelta);
      return { action: 'changed', vote: { ...existing, value: dto.value } };
    }

    const vote = await this.votesRepository.create(
      tenantId,
      userId,
      dto.targetType,
      dto.targetId,
      dto.value,
    );

    await this.updateTargetVoteCount(tenantId, dto.targetType, dto.targetId, dto.value);
    await this.adjustReputation(tenantId, targetAuthorId, dto.value === 1 ? UPVOTE_REP : DOWNVOTE_REP);

    await this.auditService.log({
      tenantId,
      userId,
      action: 'create',
      resourceType: 'vote',
      resourceId: vote.id,
      metadata: { targetType: dto.targetType, targetId: dto.targetId, value: dto.value },
    });

    return { action: 'created', vote };
  }

  private async getTargetAuthorId(
    tenantId: string,
    targetType: string,
    targetId: string,
  ): Promise<string> {
    if (targetType === 'question') {
      const question = await this.questionsRepository.findById(tenantId, targetId);
      if (!question) throw new NotFoundException('Question not found');
      return question.authorId;
    }
    const answer = await this.answersRepository.findById(tenantId, targetId);
    if (!answer) throw new NotFoundException('Answer not found');
    return answer.authorId;
  }

  private async updateTargetVoteCount(
    tenantId: string,
    targetType: string,
    targetId: string,
    delta: number,
  ) {
    if (targetType === 'question') {
      await this.questionsRepository.updateVoteCount(tenantId, targetId, delta);
    } else {
      await this.answersRepository.updateVoteCount(tenantId, targetId, delta);
    }
  }

  private async adjustReputation(tenantId: string, userId: string, delta: number) {
    await this.usersRepository.adjustReputation(tenantId, userId, delta);
  }
}
