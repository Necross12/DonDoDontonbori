import { BaseUser } from './base-user';

describe('BaseUser', () => {
  it('should retain its role', () => {
    expect(new BaseUser('reader').role).toBe('reader');
  });
});
