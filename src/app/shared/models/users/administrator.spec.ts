import { Administrator } from './administrator';

describe('Administrator', () => {
  it('should have the admin role', () => {
    expect(new Administrator().role).toBe('admin');
  });
});
