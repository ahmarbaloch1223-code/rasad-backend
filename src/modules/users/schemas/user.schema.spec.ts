import mongoose from 'mongoose';
import { describe, expect, it } from 'vitest';
import { User, UserSchema } from './user.schema.js';

describe('UserSchema', () => {
  it('creates new customer documents with an empty push-token array', async () => {
    const UserModel =
      mongoose.models[User.name] ?? mongoose.model(User.name, UserSchema);
    const customer = new UserModel({ phone: '+923123456789' });

    await customer.validate();
    expect(customer.pushTokens).toEqual([]);
  });
});
