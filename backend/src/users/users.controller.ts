/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { TenantContext } from '../common/decorators/tenant-context.decorator.js';
import type { TenantUser } from '../common/decorators/tenant-context.decorator.js';
import { UsersService } from './users.service.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  async getMe(@TenantContext() ctx: TenantUser) {
    const user = await this.usersService.getProfile(ctx.tenantId, ctx.userId);
    return { data: user };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user profile by ID' })
  async getProfile(@TenantContext() ctx: TenantUser, @Param('id') id: string) {
    const user = await this.usersService.getProfile(ctx.tenantId, id);
    return { data: user };
  }

  @Get(':id/activity')
  @ApiOperation({ summary: 'Get user profile with activity (questions and answers)' })
  async getUserActivity(@TenantContext() ctx: TenantUser, @Param('id') id: string) {
    const activity = await this.usersService.getUserActivity(ctx.tenantId, id);
    return { data: activity };
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  async updateMe(@TenantContext() ctx: TenantUser, @Body() dto: UpdateUserDto) {
    const user = await this.usersService.updateProfile(ctx.tenantId, ctx.userId, dto);
    return { data: user };
  }
}
