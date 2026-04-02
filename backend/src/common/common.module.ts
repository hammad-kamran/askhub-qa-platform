/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Global, Module } from '@nestjs/common';
import { CompliantLogger } from './services/compliant-logger.service.js';
import { AuditService } from './services/audit.service.js';

@Global()
@Module({
  providers: [CompliantLogger, AuditService],
  exports: [CompliantLogger, AuditService],
})
export class CommonModule {}
