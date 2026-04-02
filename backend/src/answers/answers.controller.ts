/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { TenantContext } from '../common/decorators/tenant-context.decorator.js';
import type { TenantUser } from '../common/decorators/tenant-context.decorator.js';
import { AnswersService } from './answers.service.js';
import { CreateAnswerDto } from './dto/create-answer.dto.js';
import { UpdateAnswerDto } from './dto/update-answer.dto.js';

@ApiTags('answers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1')
export class AnswersController {
  constructor(private readonly answersService: AnswersService) {}

  @Post('questions/:questionId/answers')
  @ApiOperation({ summary: 'Post an answer to a question' })
  async create(
    @TenantContext() ctx: TenantUser,
    @Param('questionId') questionId: string,
    @Body() dto: CreateAnswerDto,
  ) {
    const answer = await this.answersService.create(
      ctx.tenantId,
      questionId,
      ctx.userId,
      dto,
    );
    return { data: answer };
  }

  @Get('questions/:questionId/answers')
  @ApiOperation({ summary: 'Get answers for a question' })
  async findByQuestion(
    @TenantContext() ctx: TenantUser,
    @Param('questionId') questionId: string,
  ) {
    const answers = await this.answersService.findByQuestionId(ctx.tenantId, questionId);
    return { data: answers };
  }

  @Patch('answers/:id/accept')
  @ApiOperation({ summary: 'Accept an answer (question author only)' })
  async accept(
    @TenantContext() ctx: TenantUser,
    @Param('id') id: string,
  ) {
    const answer = await this.answersService.acceptAnswer(ctx.tenantId, id, ctx.userId);
    return { data: answer };
  }

  @Patch('answers/:id')
  @ApiOperation({ summary: 'Update an answer (author only)' })
  async update(
    @TenantContext() ctx: TenantUser,
    @Param('id') id: string,
    @Body() dto: UpdateAnswerDto,
  ) {
    const answer = await this.answersService.update(ctx.tenantId, ctx.userId, id, dto);
    return { data: answer };
  }

  @Delete('answers/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an answer (author only)' })
  async remove(
    @TenantContext() ctx: TenantUser,
    @Param('id') id: string,
  ) {
    await this.answersService.delete(ctx.tenantId, ctx.userId, id);
  }
}
