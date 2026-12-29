import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { MetasModule } from '../metas/metas.module.js';
import { AportesModule } from '../aportes/aportes.module.js';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

@Module({
    imports: [UsersModule, MetasModule, AportesModule],
    controllers: [ReportsController],
    providers: [ReportsService],
})
export class ReportsModule {}
