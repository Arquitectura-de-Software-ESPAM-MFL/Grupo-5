export enum RequestStatus {
    PENDING = 'pendiente',
    ACCEPTED = 'aceptada',
    REJECTED = 'rechazada',
}

export class FriendRequestEntity {
    id: number;
    senderId: number;
    receiverId: number;
    status: RequestStatus;
    createdAt: Date;
}
