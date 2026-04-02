/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { SignOptions } from 'jsonwebtoken';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';
import { eq, and, isNull, gt } from 'drizzle-orm';
import { DATABASE_CONNECTION } from '../database/database.module.js';
import type { DatabaseConnection } from '../database/database.module.js';
import { users, passwordResetTokens } from '../database/schema.js';
import { AuditService } from '../common/services/audit.service.js';
import { CompliantLogger } from '../common/services/compliant-logger.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    displayName: string;
    reputation: number;
  };
  tokens: TokenPair;
}

@Injectable()
export class AuthService {
  private readonly defaultTenantId: string;

  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: DatabaseConnection,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
    private readonly logger: CompliantLogger,
  ) {
    this.defaultTenantId =
      this.configService.get<string>('DEFAULT_TENANT_ID') ??
      '00000000-0000-0000-0000-000000000001';
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const tenantId = this.defaultTenantId;

    const existing = await this.db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          eq(users.tenantId, tenantId),
          eq(users.email, dto.email),
          isNull(users.deletedAt),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      throw new BadRequestException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const [newUser] = await this.db
      .insert(users)
      .values({
        tenantId,
        email: dto.email,
        passwordHash,
        displayName: dto.displayName,
      })
      .returning({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        reputation: users.reputation,
      });

    if (!newUser) {
      throw new BadRequestException('Failed to create user');
    }

    await this.auditService.log({
      tenantId,
      userId: newUser.id,
      action: 'create',
      resourceType: 'user',
      resourceId: newUser.id,
    });

    this.logger.log(`User registered: ${newUser.id}`, 'AuthService');

    const tokens = await this.generateTokens(newUser.id, tenantId, newUser.email);

    return { user: newUser, tokens };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const tenantId = this.defaultTenantId;

    const [user] = await this.db
      .select()
      .from(users)
      .where(
        and(
          eq(users.tenantId, tenantId),
          eq(users.email, dto.email),
          isNull(users.deletedAt),
        ),
      )
      .limit(1);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.auditService.log({
      tenantId,
      userId: user.id,
      action: 'login',
      resourceType: 'user',
      resourceId: user.id,
    });

    const tokens = await this.generateTokens(user.id, tenantId, user.email);

    return {
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        reputation: user.reputation,
      },
      tokens,
    };
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    try {
      const payload = this.jwtService.verify<{
        sub: string;
        tenantId: string;
        email: string;
        type: string;
      }>(refreshToken);

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.generateTokens(payload.sub, payload.tenantId, payload.email);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string; resetToken: string }> {
    const tenantId = this.defaultTenantId;

    const [user] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          eq(users.tenantId, tenantId),
          eq(users.email, dto.email),
          isNull(users.deletedAt),
        ),
      )
      .limit(1);

    if (!user) {
      return { message: 'If the email exists, a reset link has been sent.', resetToken: '' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await this.db.insert(passwordResetTokens).values({
      tenantId,
      userId: user.id,
      token,
      expiresAt,
    });

    await this.auditService.log({
      tenantId,
      userId: user.id,
      action: 'forgot_password',
      resourceType: 'user',
      resourceId: user.id,
    });

    this.logger.log(`Password reset requested for user: ${user.id}`, 'AuthService');

    return { message: 'If the email exists, a reset link has been sent.', resetToken: token };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const [resetRecord] = await this.db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.token, dto.token),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);

    if (!resetRecord) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);

    await this.db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, resetRecord.userId));

    await this.db
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(eq(passwordResetTokens.id, resetRecord.id));

    await this.auditService.log({
      tenantId: resetRecord.tenantId,
      userId: resetRecord.userId,
      action: 'reset_password',
      resourceType: 'user',
      resourceId: resetRecord.userId,
    });

    this.logger.log(`Password reset completed for user: ${resetRecord.userId}`, 'AuthService');

    return { message: 'Password has been reset successfully.' };
  }

  private async generateTokens(
    userId: string,
    tenantId: string,
    email: string,
  ): Promise<TokenPair> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, tenantId, email, type: 'access' },
        { expiresIn: this.configService.get<string>('JWT_EXPIRATION', '15m') as SignOptions['expiresIn'] },
      ),
      this.jwtService.signAsync(
        { sub: userId, tenantId, email, type: 'refresh' },
        { expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d') as SignOptions['expiresIn'] },
      ),
    ]);

    return { accessToken, refreshToken };
  }
}
