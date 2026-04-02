/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { IsOptional, IsString, MinLength, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateQuestionDto {
  @ApiPropertyOptional({ example: 'How do I use Drizzle ORM with NestJS?' })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  title?: string;

  @ApiPropertyOptional({ example: 'I am trying to set up Drizzle ORM in a NestJS project...' })
  @IsOptional()
  @IsString()
  @MinLength(20)
  @MaxLength(50000)
  body?: string;
}
