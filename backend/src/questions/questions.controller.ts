/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { TenantContext } from '../common/decorators/tenant-context.decorator.js';
import type { TenantUser } from '../common/decorators/tenant-context.decorator.js';
import { QuestionsService } from './questions.service.js';
import { CreateQuestionDto } from './dto/create-question.dto.js';
import { QuestionFiltersDto } from './dto/question-filters.dto.js';

@ApiTags('questions')
@Controller('api/v1/questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ask a new question' })
  async create(
    @TenantContext() ctx: TenantUser,
    @Body() dto: CreateQuestionDto,
  ) {
    const question = await this.questionsService.create(ctx.tenantId, ctx.userId, dto);
    return { data: question };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List questions with pagination and filters' })
  async findMany(
    @TenantContext() ctx: TenantUser,
    @Query() filters: QuestionFiltersDto,
  ) {
    return this.questionsService.findMany(ctx.tenantId, filters);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a question by ID' })
  async findOne(
    @TenantContext() ctx: TenantUser,
    @Param('id') id: string,
  ) {
    const question = await this.questionsService.findById(ctx.tenantId, id);
    return { data: question };
  }
}
