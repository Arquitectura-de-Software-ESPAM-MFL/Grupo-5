import { InMemoryStore } from '../common/in-memory-store.js';
import { Injectable } from '@nestjs/common';
import { FriendRequestEntity, RequestStatus } from './friend-request.entity.js';

@Injectable()
export class FriendsRepository {
    constructor(private readonly store: InMemoryStore) {}

    create(senderId: number, receiverId: number) {
        const request: FriendRequestEntity = {
            id: this.store.requests.length + 1,
            senderId,
            receiverId,
            status: RequestStatus.PENDING,
            createdAt: new Date(),
        };
        this.store.requests.push(request);
        return request;
    }

    findById(id: number) {
        return this.store.requests.find((r) => r.id === id);
    }

    findByUser(userId: number) {
        return this.store.requests.filter((r) => r.senderId === userId || r.receiverId === userId);
    }
}
