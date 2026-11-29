import { Controller, Delete, Get, NotFoundException, type INestApplication } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { Paginated } from '@repo/contracts';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ResponseInterceptor } from './response.interceptor.js';

@Controller('items')
class ItemsController {
  @Get('object')
  object(): { id: string } {
    return { id: '1' };
  }

  @Get('array')
  array(): number[] {
    return [1, 2];
  }

  @Get('text')
  text(): string {
    return 'hello';
  }

  @Get('null')
  nothing(): null {
    return null;
  }

  @Get('list')
  list(): Paginated<string> {
    return { items: ['a', 'b'], meta: { page: 1, pageSize: 2, total: 5 } };
  }

  @Delete('one')
  remove(): void {
    // no body
  }

  @Get('missing')
  missing(): never {
    throw new NotFoundException();
  }
}

describe('ResponseEnvelopeInterceptor', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ItemsController],
      providers: [{ provide: APP_INTERCEPTOR, useClass: ResponseInterceptor }],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('wraps an object in data', async () => {
    const response = await request(app.getHttpServer()).get('/items/object').expect(200);

    expect(response.body).toEqual({ data: { id: '1' } });
  });

  it('wraps a plain array in data, without meta', async () => {
    const response = await request(app.getHttpServer()).get('/items/array').expect(200);

    expect(response.body).toEqual({ data: [1, 2] });
  });

  it('wraps a string in data', async () => {
    const response = await request(app.getHttpServer()).get('/items/text').expect(200);

    expect(response.body).toEqual({ data: 'hello' });
  });

  it('wraps null in data instead of answering 204', async () => {
    const response = await request(app.getHttpServer()).get('/items/null').expect(200);

    expect(response.body).toEqual({ data: null });
  });

  it('turns { items, meta } into data and meta', async () => {
    const response = await request(app.getHttpServer()).get('/items/list').expect(200);

    expect(response.body).toEqual({
      data: ['a', 'b'],
      meta: { page: 1, pageSize: 2, total: 5 },
    });
  });

  it('answers 204 with no body when the handler returns nothing', async () => {
    const response = await request(app.getHttpServer()).delete('/items/one').expect(204);

    expect(response.text).toBe('');
    expect(response.body).toEqual({});
  });

  it('does not wrap errors', async () => {
    const response = await request(app.getHttpServer()).get('/items/missing').expect(404);

    expect(response.body).not.toHaveProperty('data');
  });
});
