import { NotificationType } from './notifications.entity.js';

export class SendNotificationDto {
    recipientId: number;
    type: NotificationType;
    message: string;
}
