import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { UserId } from '../common/user-id.decorator.js';
import { SendNotificationDto } from './send-notification.dto.js';
import { NotificationsService } from './notifications.service.js';

@Controller('notifications')
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) {}

    @Post()
    send(@Body() dto: SendNotificationDto) {
        return this.notificationsService.send(dto);
    }

    @Get()
    list(@UserId() userId: number) {
        return this.notificationsService.list(userId);
    }

    @Patch(':id/read')
    markAsRead(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.notificationsService.markAsRead(userId, id);
    }
}
