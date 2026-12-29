import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { UserId } from '../common/user-id.decorator.js';
import { CreateMetaDto, InviteDto, UpdateMetaDto } from './meta.dto.js';
import { MetasService } from './metas.service.js';

@Controller('metas')
export class MetasController {
    constructor(private readonly metasService: MetasService) {}

    @Post()
    create(@UserId() userId: number, @Body() dto: CreateMetaDto) {
        return this.metasService.create(userId, dto);
    }

    @Get()
    list(@UserId() userId: number) {
        return this.metasService.list(userId);
    }

    @Get(':id')
    detail(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.metasService.detail(userId, id);
    }

    @Patch(':id')
    update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMetaDto) {
        return this.metasService.update(userId, id, dto);
    }

    @Post(':id/invite')
    invite(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: InviteDto) {
        return this.metasService.invite(userId, id, dto.friendIds);
    }

    @Patch(':id/close')
    close(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.metasService.close(userId, id);
    }

    @Get(':id/share')
    share(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.metasService.share(userId, id);
    }
}
