import { expect } from 'chai';
import { ApiError } from '../utils/ApiError.js';
import { response } from '../utils/ApiResponse.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';
import { noteSchema, noteUpdateSchema } from '../validators/noteValidator.js';

describe('API utilities and request validation', () => {
  it('formats successful responses consistently', () => {
    expect(response({ ok: true }, 'Done')).to.deep.equal({
      success: true,
      message: 'Done',
      data: { ok: true },
    });
  });

  it('keeps status code and validation details on API errors', () => {
    const error = new ApiError(422, 'Invalid input', [{ field: 'email' }]);
    expect(error.statusCode).to.equal(422);
    expect(error.errors).to.deep.equal([{ field: 'email' }]);
  });

  it('accepts the existing signup form fields and rejects mismatched confirmations', () => {
    const valid = {
      body: {
        name: 'Leaf User',
        email: 'leaf@example.com',
        password: 'strong-pass-123',
        confirm: 'strong-pass-123',
      },
    };
    expect(registerSchema.safeParse(valid).success).to.equal(true);
    expect(
      registerSchema.safeParse({
        ...valid,
        body: { ...valid.body, confirm: 'different' },
      }).success,
    ).to.equal(false);
  });

  it('rejects invalid login credentials and empty note titles', () => {
    expect(
      loginSchema.safeParse({ body: { email: 'invalid', password: '' } })
        .success,
    ).to.equal(false);
    expect(
      noteSchema.safeParse({ body: { title: '  ', content: '' } }).success,
    ).to.equal(false);
  });

  it('requires at least one field for note updates', () => {
    expect(noteUpdateSchema.safeParse({ body: {} }).success).to.equal(false);
    expect(
      noteUpdateSchema.safeParse({ body: { content: '<p>updated</p>' } })
        .success,
    ).to.equal(true);
  });
});
