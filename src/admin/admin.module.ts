import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { MetasModule } from '../metas/metas.module.js';
import { AportesModule } from '../aportes/aportes.module.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

@Module({
    imports: [UsersModule, MetasModule, AportesModule],
    controllers: [AdminController],
    providers: [AdminService],
})
export class AdminModule {}
