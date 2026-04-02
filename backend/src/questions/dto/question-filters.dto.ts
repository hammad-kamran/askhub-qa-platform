/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { IsOptional, IsString, IsIn } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CursorPaginationDto } from '../../common/dto/pagination.dto.js';

export class QuestionFiltersDto extends CursorPaginationDto {
  @ApiPropertyOptional({ enum: ['newest', 'votes', 'unanswered'] })
  @IsOptional()
  @IsString()
  @IsIn(['newest', 'votes', 'unanswered'])
  sort?: string = 'newest';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
