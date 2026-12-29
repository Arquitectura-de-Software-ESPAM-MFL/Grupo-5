import { InMemoryStore } from '../common/in-memory-store.js';
import { Injectable } from '@nestjs/common';
import { Role, UsersEntity } from './users.entity.js';

export type NewUser = Pick<UsersEntity, 'name' | 'lastName' | 'identificationNumber' | 'email' | 'password' | 'provider'>;

@Injectable()
export class UsersRepository {
    constructor(private readonly store: InMemoryStore) {}

    create(data: NewUser) {
        const user: UsersEntity = {
            ...data,
            id: this.store.users.length + 1,
            photoUrl: '',
            blocked: false,
            role: Role.USER,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.store.users.push(user);
        return user;
    }

    findAll() {
        return this.store.users;
    }

    findById(id: number) {
        return this.store.users.find((user) => user.id === id);
    }

    findByEmail(email: string) {
        return this.store.users.find((user) => user.email === email);
    }

    update(user: UsersEntity, changes: Partial<UsersEntity>) {
        return Object.assign(user, changes, { updatedAt: new Date() });
    }
}
