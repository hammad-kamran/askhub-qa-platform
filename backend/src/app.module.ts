/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module.js';
import { CommonModule } from './common/common.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { QuestionsModule } from './questions/questions.module.js';
import { AnswersModule } from './answers/answers.module.js';
import { VotesModule } from './votes/votes.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    CommonModule,
    AuthModule,
    UsersModule,
    QuestionsModule,
    AnswersModule,
    VotesModule,
  ],
})
export class AppModule {}
