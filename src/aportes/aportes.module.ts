import { Module } from '@nestjs/common';
import { MetasModule } from '../metas/metas.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { AportesController } from './aportes.controller.js';
import { AportesService } from './aportes.service.js';
import { AportesRepository } from './aportes.repository.js';

@Module({
    imports: [MetasModule, NotificationsModule],
    controllers: [AportesController],
    providers: [AportesService, AportesRepository],
    exports: [AportesService],
})
export class AportesModule {}
