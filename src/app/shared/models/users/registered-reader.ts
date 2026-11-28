import { BaseUser } from './base-user';

export class RegisteredReader extends BaseUser {
  constructor() {
    super('reader');
  }
}
