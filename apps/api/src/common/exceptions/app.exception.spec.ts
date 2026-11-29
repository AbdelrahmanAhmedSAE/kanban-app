import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpStatus,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ErrorCode } from '@repo/contracts';
import { describe, expect, it } from 'vitest';
import { AppException } from './app.exception.js';

describe('AppException', () => {
  describe('constructor', () => {
    it.each(Object.values(ErrorCode))(
      '%s has an error HTTP status and a default message',
      (code) => {
        const exception = new AppException(code);

        expect(exception.getStatus()).toBeGreaterThanOrEqual(HttpStatus.BAD_REQUEST);
        expect(exception.getStatus()).toBeLessThan(600);
        expect(exception.message).not.toBe('');
        expect(exception.code).toBe(code);
      },
    );

    it('maps INTERNAL_ERROR to 500', () => {
      expect(new AppException(ErrorCode.INTERNAL_ERROR).getStatus()).toBe(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    });

    it('keeps details and accepts a custom message', () => {
      const exception = new AppException(ErrorCode.CONFLICT, { field: 'email' }, 'Email in use.');

      expect(exception.details).toEqual({ field: 'email' });
      expect(exception.message).toBe('Email in use.');
    });
  });

  describe('from', () => {
    it('returns an AppException unchanged', () => {
      const original = new AppException(ErrorCode.FORBIDDEN, { reason: 'x' });

      expect(AppException.from(original)).toBe(original);
    });

    it.each<[string, unknown, ErrorCode]>([
      ['UnauthorizedException', new UnauthorizedException(), ErrorCode.UNAUTHENTICATED],
      ['ForbiddenException', new ForbiddenException(), ErrorCode.FORBIDDEN],
      ['NotFoundException', new NotFoundException(), ErrorCode.NOT_FOUND],
      ['ConflictException', new ConflictException(), ErrorCode.CONFLICT],
      ['BadRequestException', new BadRequestException(), ErrorCode.VALIDATION_FAILED],
      ['a plain Error', new Error('boom'), ErrorCode.INTERNAL_ERROR],
      ['a string', 'boom', ErrorCode.INTERNAL_ERROR],
      ['null', null, ErrorCode.INTERNAL_ERROR],
    ])('converts %s', (_name, input, expected) => {
      expect(AppException.from(input).code).toBe(expected);
    });

    it('never forwards the message of the original error', () => {
      const converted = [
        AppException.from(new NotFoundException('secret path')),
        AppException.from(new Error('secret password')),
      ];

      for (const exception of converted) {
        expect(exception.message).not.toContain('secret');
      }
    });
  });
});
