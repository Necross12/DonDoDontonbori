import { RegisteredReader } from './registered-reader';

describe('RegisteredReader', () => {
  it('should have the reader role', () => {
    expect(new RegisteredReader().role).toBe('reader');
  });
});
