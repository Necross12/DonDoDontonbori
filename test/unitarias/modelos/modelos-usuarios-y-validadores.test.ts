import { FormControl } from '@angular/forms';
import { Administrator } from '../../../src/app/shared/models/users/administrator';
import { AnonymousReader } from '../../../src/app/shared/models/users/anonymous-reader';
import { BaseUser } from '../../../src/app/shared/models/users/base-user';
import { Publisher } from '../../../src/app/shared/models/users/publisher';
import { RegisteredReader } from '../../../src/app/shared/models/users/registered-reader';
import { publicAsset } from '../../../src/app/shared/validators/comic-validators';

describe('user models', () => {
  it('assigns the role for each user kind', () => {
    expect(new Administrator().role).toBe('admin');
    expect(new AnonymousReader().role).toBe('visitor');
    expect(new Publisher().role).toBe('publisher');
    expect(new RegisteredReader().role).toBe('reader');
  });

  it('stores the role on the base user', () => {
    expect(new BaseUser('reader').role).toBe('reader');
  });
});

describe('publicAsset validator', () => {
  const validator = publicAsset(['jpg', 'webp']);

  it('accepts paths with an allowed extension', () => {
    expect(validator(new FormControl('/covers/one-piece.webp'))).toBeNull();
  });

  it('rejects traversal and unsupported extensions', () => {
    expect(validator(new FormControl('/covers/../private.webp'))).not.toBeNull();
    expect(validator(new FormControl('/covers/cover.png'))).not.toBeNull();
  });
});
