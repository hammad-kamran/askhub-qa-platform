/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AnswersRepository } from './answers.repository.js';
import { QuestionsRepository } from '../questions/questions.repository.js';
import { AuditService } from '../common/services/audit.service.js';
import { CreateAnswerDto } from './dto/create-answer.dto.js';

@Injectable()
export class AnswersService {
  constructor(
    private readonly answersRepository: AnswersRepository,
    private readonly questionsRepository: QuestionsRepository,
    private readonly auditService: AuditService,
  ) {}

  async create(tenantId: string, questionId: string, userId: string, dto: CreateAnswerDto) {
    const question = await this.questionsRepository.findById(tenantId, questionId);
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const answer = await this.answersRepository.create(tenantId, questionId, userId, dto.body);

    await this.questionsRepository.updateAnswerCount(tenantId, questionId, 1);

    await this.auditService.log({
      tenantId,
      userId,
      action: 'create',
      resourceType: 'answer',
      resourceId: answer.id,
      metadata: { questionId },
    });

    return answer;
  }

  async findByQuestionId(tenantId: string, questionId: string) {
    return this.answersRepository.findByQuestionId(tenantId, questionId);
  }

  async acceptAnswer(tenantId: string, answerId: string, userId: string) {
    const answer = await this.answersRepository.findById(tenantId, answerId);
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    const question = await this.questionsRepository.findById(tenantId, answer.questionId);
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    if (question.authorId !== userId) {
      throw new ForbiddenException('Only the question author can accept an answer');
    }

    await this.answersRepository.unacceptByQuestion(tenantId, answer.questionId);
    const accepted = await this.answersRepository.markAccepted(tenantId, answerId);

    await this.auditService.log({
      tenantId,
      userId,
      action: 'accept',
      resourceType: 'answer',
      resourceId: answerId,
      metadata: { questionId: answer.questionId },
    });

    return accepted;
  }
}
