import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { FriendsController } from './friends.controller.js';
import { FriendsService } from './friends.service.js';
import { FriendsRepository } from './friends.repository.js';

@Module({
    imports: [UsersModule, NotificationsModule],
    controllers: [FriendsController],
    providers: [FriendsService, FriendsRepository],
    exports: [FriendsService],
})
export class FriendsModule {}
