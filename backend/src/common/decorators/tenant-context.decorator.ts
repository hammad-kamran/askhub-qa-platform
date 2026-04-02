/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface TenantUser {
  userId: string;
  tenantId: string;
  email: string;
}

export const TenantContext = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): TenantUser => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const user = request.user as TenantUser | undefined;
    if (!user?.tenantId) {
      throw new Error('Tenant context is not available');
    }
    return user;
  },
);
