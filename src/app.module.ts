import { Module } from '@nestjs/common';
import { StoreModule } from './common/in-memory-store.js';
import { UsersModule } from './users/users.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { FriendsModule } from './friends/friends.module.js';
import { MetasModule } from './metas/metas.module.js';
import { AportesModule } from './aportes/aportes.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { AdminModule } from './admin/admin.module.js';

@Module({
    imports: [
        StoreModule,
        UsersModule,
        NotificationsModule,
        FriendsModule,
        MetasModule,
        AportesModule,
        ReportsModule,
        AdminModule,
    ],
})
export class AppModule {}
