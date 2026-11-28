import { Publisher } from './publisher';

describe('Publisher', () => {
  it('should have the publisher role', () => {
    expect(new Publisher().role).toBe('publisher');
  });
});
