import { Global, Injectable, Module } from '@nestjs/common';
import type { AporteEntity } from '../aportes/aportes.entity.js';
import type { FriendRequestEntity } from '../friends/friend-request.entity.js';
import type { MetaEntity } from '../metas/metas.entity.js';
import type { NotificationEntity } from '../notifications/notifications.entity.js';
import type { UsersEntity } from '../users/users.entity.js';

@Injectable()
export class InMemoryStore {
    users: UsersEntity[] = [];
    requests: FriendRequestEntity[] = [];
    metas: MetaEntity[] = [];
    aportes: AporteEntity[] = [];
    notifications: NotificationEntity[] = [];
}

@Global()
@Module({ providers: [InMemoryStore], exports: [InMemoryStore] })
export class StoreModule {}
