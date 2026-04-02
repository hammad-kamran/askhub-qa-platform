/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { QuestionsRepository } from './questions.repository.js';
import { AuditService } from '../common/services/audit.service.js';
import { CreateQuestionDto } from './dto/create-question.dto.js';
import { UpdateQuestionDto } from './dto/update-question.dto.js';
import { QuestionFiltersDto } from './dto/question-filters.dto.js';

@Injectable()
export class QuestionsService {
  constructor(
    private readonly questionsRepository: QuestionsRepository,
    private readonly auditService: AuditService,
  ) {}

  async create(tenantId: string, userId: string, dto: CreateQuestionDto) {
    const question = await this.questionsRepository.create(
      tenantId,
      userId,
      dto.title,
      dto.body,
    );

    await this.auditService.log({
      tenantId,
      userId,
      action: 'create',
      resourceType: 'question',
      resourceId: question.id,
    });

    return question;
  }

  async findMany(tenantId: string, filters: QuestionFiltersDto) {
    return this.questionsRepository.findMany(tenantId, filters);
  }

  async findById(tenantId: string, questionId: string) {
    const question = await this.questionsRepository.findById(tenantId, questionId);
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    await this.questionsRepository.incrementViewCount(tenantId, questionId);

    return question;
  }

  async update(tenantId: string, userId: string, questionId: string, dto: UpdateQuestionDto) {
    const updated = await this.questionsRepository.update(
      tenantId,
      questionId,
      userId,
      dto.title,
      dto.body,
    );

    if (!updated) {
      throw new NotFoundException('Question not found');
    }

    await this.auditService.log({
      tenantId,
      userId,
      action: 'update',
      resourceType: 'question',
      resourceId: questionId,
    });

    return updated;
  }

  async delete(tenantId: string, userId: string, questionId: string) {
    const deleted = await this.questionsRepository.softDelete(tenantId, questionId, userId);

    if (!deleted) {
      throw new NotFoundException('Question not found');
    }

    await this.auditService.log({
      tenantId,
      userId,
      action: 'delete',
      resourceType: 'question',
      resourceId: questionId,
    });
  }
}
