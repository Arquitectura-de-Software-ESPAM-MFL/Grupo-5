import { InMemoryStore } from '../common/in-memory-store.js';
import { Injectable } from '@nestjs/common';
import { NotificationEntity, NotificationType } from './notifications.entity.js';

@Injectable()
export class NotificationsRepository {
    constructor(private readonly store: InMemoryStore) {}

    create(recipientId: number, type: NotificationType, message: string) {
        const notification: NotificationEntity = {
            id: this.store.notifications.length + 1,
            recipientId,
            type,
            message,
            read: false,
            createdAt: new Date(),
        };
        this.store.notifications.push(notification);
        return notification;
    }

    findById(id: number) {
        return this.store.notifications.find((n) => n.id === id);
    }

    findByRecipient(recipientId: number) {
        return this.store.notifications.filter((n) => n.recipientId === recipientId);
    }
}
