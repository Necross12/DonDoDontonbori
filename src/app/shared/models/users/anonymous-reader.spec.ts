import { AnonymousReader } from './anonymous-reader';

describe('AnonymousReader', () => {
  it('should have the visitor role', () => {
    expect(new AnonymousReader().role).toBe('visitor');
  });
});
