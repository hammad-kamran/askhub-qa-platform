/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { TenantContext } from '../common/decorators/tenant-context.decorator.js';
import type { TenantUser } from '../common/decorators/tenant-context.decorator.js';
import { VotesService } from './votes.service.js';
import { CreateVoteDto } from './dto/create-vote.dto.js';

@ApiTags('votes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Post()
  @ApiOperation({ summary: 'Vote on a question or answer (toggle behavior)' })
  async vote(
    @TenantContext() ctx: TenantUser,
    @Body() dto: CreateVoteDto,
  ) {
    const result = await this.votesService.vote(ctx.tenantId, ctx.userId, dto);
    return { data: result };
  }
}
