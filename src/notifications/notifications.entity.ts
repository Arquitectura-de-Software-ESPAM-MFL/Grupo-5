export enum NotificationType {
    REQUEST = 'solicitud',
    INVITATION = 'invitacion',
    CONFIRMATION = 'confirmacion',
}

export class NotificationEntity {
    id: number;
    recipientId: number;
    type: NotificationType;
    message: string;
    read: boolean;
    createdAt: Date;
}
