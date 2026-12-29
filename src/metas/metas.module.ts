import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { FriendsModule } from '../friends/friends.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { MetasController } from './metas.controller.js';
import { MetasService } from './metas.service.js';
import { MetasRepository } from './metas.repository.js';

@Module({
    imports: [UsersModule, FriendsModule, NotificationsModule],
    controllers: [MetasController],
    providers: [MetasService, MetasRepository],
    exports: [MetasService],
})
export class MetasModule {}
