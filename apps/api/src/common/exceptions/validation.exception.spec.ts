import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { validationExceptionFactory } from './validation.exception.js';

const schema = z.object({
  title: z.string().trim().min(1).max(5),
  address: z.object({ city: z.string() }),
});

// The same call the validation pipe makes: the Standard Schema interface.
async function issuesOf(value: unknown) {
  const result = await schema['~standard'].validate(value);
  if (!result.issues) throw new Error('expected validation to fail');
  return result.issues;
}

describe('toValidationException', () => {
  it('maps each failing field to its issue codes', async () => {
    const exception = validationExceptionFactory(
      await issuesOf({ title: '', address: { city: 5 } }),
    );

    expect(exception.fields).toEqual({
      title: ['too_small'],
      'address.city': ['invalid_type'],
    });
  });

  it('reports too_big for a value over the limit', async () => {
    const exception = validationExceptionFactory(
      await issuesOf({ title: 'too long', address: { city: 'Cairo' } }),
    );

    expect(exception.fields).toEqual({ title: ['too_big'] });
  });

  it('reports a missing field as invalid_type', async () => {
    const exception = validationExceptionFactory(
      await issuesOf({ address: { city: 'Cairo' } }),
    );

    expect(exception.fields).toEqual({ title: ['invalid_type'] });
  });

  it('uses the root key when the body itself is not an object', async () => {
    const exception = validationExceptionFactory(await issuesOf('text'));

    expect(exception.fields).toEqual({ $: ['invalid_type'] });
  });
});
