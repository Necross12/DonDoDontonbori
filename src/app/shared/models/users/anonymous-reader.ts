import { BaseUser } from './base-user';

export class AnonymousReader extends BaseUser {
  constructor() {
    super('visitor');
  }
}
