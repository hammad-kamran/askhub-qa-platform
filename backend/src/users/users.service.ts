/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository.js';
import { AuditService } from '../common/services/audit.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly auditService: AuditService,
  ) {}

  async getProfile(tenantId: string, userId: string) {
    const user = await this.usersRepository.findById(tenantId, userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(tenantId: string, userId: string, dto: UpdateUserDto) {
    if (dto.displayName) {
      const updated = await this.usersRepository.updateDisplayName(
        tenantId,
        userId,
        dto.displayName,
      );
      if (!updated) {
        throw new NotFoundException('User not found');
      }

      await this.auditService.log({
        tenantId,
        userId,
        action: 'update',
        resourceType: 'user',
        resourceId: userId,
      });

      return updated;
    }

    return this.getProfile(tenantId, userId);
  }

  async getUserActivity(tenantId: string, userId: string) {
    const user = await this.usersRepository.findById(tenantId, userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const [userQuestions, userAnswers, stats] = await Promise.all([
      this.usersRepository.getUserQuestions(tenantId, userId),
      this.usersRepository.getUserAnswers(tenantId, userId),
      this.usersRepository.getUserStats(tenantId, userId),
    ]);

    return {
      user,
      stats,
      questions: userQuestions,
      answers: userAnswers,
    };
  }
}
