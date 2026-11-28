export type UserRole = 'visitor' | 'reader' | 'publisher' | 'admin';

export class BaseUser {
  constructor(readonly role: UserRole) {}
}
