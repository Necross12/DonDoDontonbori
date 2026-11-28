import { BaseUser } from './base-user';

export class Administrator extends BaseUser {
  constructor() {
    super('admin');
  }
}
