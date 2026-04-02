/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import { Injectable, LoggerService, LogLevel } from '@nestjs/common';

const PROHIBITED_TERMS = [
  'password',
  'ssn',
  'creditcard',
  'credit_card',
  'token',
  'aiprompt',
  'ai_prompt',
  'secret',
  'authorization',
];

@Injectable()
export class CompliantLogger implements LoggerService {
  private sanitize(message: string): string {
    let sanitized = message;
    for (const term of PROHIBITED_TERMS) {
      const regex = new RegExp(term, 'gi');
      sanitized = sanitized.replace(regex, '[REDACTED]');
    }
    return sanitized;
  }

  log(message: string, context?: string): void {
    const sanitized = this.sanitize(message);
    process.stdout.write(
      JSON.stringify({
        level: 'info',
        message: sanitized,
        context,
        timestamp: new Date().toISOString(),
      }) + '\n',
    );
  }

  error(message: string, trace?: string, context?: string): void {
    const sanitized = this.sanitize(message);
    process.stderr.write(
      JSON.stringify({
        level: 'error',
        message: sanitized,
        trace: trace ? '[TRACE_AVAILABLE]' : undefined,
        context,
        timestamp: new Date().toISOString(),
      }) + '\n',
    );
  }

  warn(message: string, context?: string): void {
    const sanitized = this.sanitize(message);
    process.stdout.write(
      JSON.stringify({
        level: 'warn',
        message: sanitized,
        context,
        timestamp: new Date().toISOString(),
      }) + '\n',
    );
  }

  debug(message: string, context?: string): void {
    const sanitized = this.sanitize(message);
    process.stdout.write(
      JSON.stringify({
        level: 'debug',
        message: sanitized,
        context,
        timestamp: new Date().toISOString(),
      }) + '\n',
    );
  }

  verbose(message: string, context?: string): void {
    const sanitized = this.sanitize(message);
    process.stdout.write(
      JSON.stringify({
        level: 'verbose',
        message: sanitized,
        context,
        timestamp: new Date().toISOString(),
      }) + '\n',
    );
  }

  fatal(message: string, context?: string): void {
    const sanitized = this.sanitize(message);
    process.stderr.write(
      JSON.stringify({
        level: 'fatal',
        message: sanitized,
        context,
        timestamp: new Date().toISOString(),
      }) + '\n',
    );
  }

  setLogLevels(_levels: LogLevel[]): void {
    // Controlled via Application Insights in production
  }
}
