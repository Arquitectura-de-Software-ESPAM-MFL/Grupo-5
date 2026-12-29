import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { UserId } from '../common/user-id.decorator.js';
import { CreateAporteDto } from './create-aporte.dto.js';
import { ContributionStatus } from './aportes.entity.js';
import { AportesService } from './aportes.service.js';

@Controller('aportes')
export class AportesController {
    constructor(private readonly aportesService: AportesService) {}

    @Post()
    create(@UserId() userId: number, @Body() dto: CreateAporteDto) {
        return this.aportesService.create(userId, dto);
    }

    @Get('meta/:metaId')
    listByMeta(@UserId() userId: number, @Param('metaId', ParseIntPipe) metaId: number) {
        return this.aportesService.listByMeta(userId, metaId);
    }

    @Patch(':id/confirm')
    confirm(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.aportesService.review(userId, id, ContributionStatus.APPROVED);
    }

    @Patch(':id/reject')
    reject(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.aportesService.review(userId, id, ContributionStatus.REJECTED);
    }
}
