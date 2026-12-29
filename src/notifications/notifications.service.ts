import { Injectable, NotFoundException } from '@nestjs/common';
import { requireOneOf, requireText } from '../common/validation.js';
import { SendNotificationDto } from './send-notification.dto.js';
import { NotificationType } from './notifications.entity.js';
import { NotificationsRepository } from './notifications.repository.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class NotificationsService {
    constructor(
        private readonly notificationsRepository: NotificationsRepository,
        private readonly usersService: UsersService,
    ) {}

    send(dto: SendNotificationDto) {
        const recipient = this.usersService.getActiveUser(dto.recipientId);
        return this.notify(
            recipient.id,
            requireOneOf(dto.type, Object.values(NotificationType), 'type'),
            requireText(dto.message, 'message'),
        );
    }

    notify(recipientId: number, type: NotificationType, message: string) {
        return this.notificationsRepository.create(recipientId, type, message);
    }

    list(userId: number) {
        this.usersService.getActiveUser(userId);
        return this.notificationsRepository.findByRecipient(userId);
    }

    markAsRead(userId: number, id: number) {
        const notification = this.notificationsRepository.findById(id);
        if (!notification || notification.recipientId !== userId) {
            throw new NotFoundException('La notificacion no existe');
        }
        notification.read = true;
        return notification;
    }
}
