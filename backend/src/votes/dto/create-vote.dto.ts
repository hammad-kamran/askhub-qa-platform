/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { IsString, IsIn, IsUUID, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVoteDto {
  @ApiProperty({ enum: ['question', 'answer'] })
  @IsString()
  @IsIn(['question', 'answer'])
  targetType!: 'question' | 'answer';

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  targetId!: string;

  @ApiProperty({ example: 1, enum: [1, -1] })
  @IsInt()
  @IsIn([1, -1])
  value!: 1 | -1;
}
