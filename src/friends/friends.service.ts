import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { RequestStatus } from './friend-request.entity.js';
import { NotificationType } from '../notifications/notifications.entity.js';
import { FriendsRepository } from './friends.repository.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class FriendsService {
    constructor(
        private readonly friendsRepository: FriendsRepository,
        private readonly usersService: UsersService,
        private readonly notificationsService: NotificationsService,
    ) {}

    sendRequest(senderId: number, receiverId: number) {
        const sender = this.usersService.getActiveUser(senderId);
        this.usersService.getActiveUser(receiverId);

        if (senderId === receiverId) {
            throw new BadRequestException('No puedes enviarte una solicitud a ti mismo');
        }
        const duplicated = this.friendsRepository
            .findByUser(senderId)
            .some((r) => (r.senderId === receiverId || r.receiverId === receiverId) && r.status !== RequestStatus.REJECTED);
        if (duplicated) {
            throw new BadRequestException('Ya son amigos o hay una solicitud pendiente');
        }

        const request = this.friendsRepository.create(senderId, receiverId);
        this.notificationsService.notify(receiverId, NotificationType.REQUEST, `${sender.name} te envio una solicitud de amistad`);
        return request;
    }

    pendingRequests(userId: number) {
        this.usersService.getActiveUser(userId);
        return this.friendsRepository
            .findByUser(userId)
            .filter((r) => r.receiverId === userId && r.status === RequestStatus.PENDING);
    }

    respond(userId: number, requestId: number, status: RequestStatus) {
        this.usersService.getActiveUser(userId);
        const request = this.friendsRepository.findById(requestId);

        if (!request || request.receiverId !== userId) {
            throw new NotFoundException('La solicitud no existe');
        }
        if (request.status !== RequestStatus.PENDING) {
            throw new BadRequestException('La solicitud ya fue respondida');
        }
        request.status = status;
        return request;
    }

    listFriends(userId: number) {
        this.usersService.getActiveUser(userId);
        const ids = this.friendIds(userId);
        return this.usersService.getAllUsers().filter((user) => ids.includes(user.id));
    }

    friendIds(userId: number) {
        return this.friendsRepository
            .findByUser(userId)
            .filter((r) => r.status === RequestStatus.ACCEPTED)
            .map((r) => (r.senderId === userId ? r.receiverId : r.senderId));
    }
}
