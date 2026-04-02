/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Module } from '@nestjs/common';
import { QuestionsModule } from '../questions/questions.module.js';
import { AnswersModule } from '../answers/answers.module.js';
import { UsersModule } from '../users/users.module.js';
import { VotesController } from './votes.controller.js';
import { VotesService } from './votes.service.js';
import { VotesRepository } from './votes.repository.js';

@Module({
  imports: [QuestionsModule, AnswersModule, UsersModule],
  controllers: [VotesController],
  providers: [VotesService, VotesRepository],
  exports: [VotesService],
})
export class VotesModule {}
