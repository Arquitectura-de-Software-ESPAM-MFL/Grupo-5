import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { UserId } from '../common/user-id.decorator.js';
import { SendRequestDto } from './send-request.dto.js';
import { RequestStatus } from './friend-request.entity.js';
import { FriendsService } from './friends.service.js';

@Controller('friends')
export class FriendsController {
    constructor(private readonly friendsService: FriendsService) {}

    @Get()
    list(@UserId() userId: number) {
        return this.friendsService.listFriends(userId);
    }

    @Get('requests')
    pending(@UserId() userId: number) {
        return this.friendsService.pendingRequests(userId);
    }

    @Post('requests')
    send(@UserId() userId: number, @Body() dto: SendRequestDto) {
        return this.friendsService.sendRequest(userId, dto.receiverId);
    }

    @Patch('requests/:id/accept')
    accept(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.friendsService.respond(userId, id, RequestStatus.ACCEPTED);
    }

    @Patch('requests/:id/reject')
    reject(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
        return this.friendsService.respond(userId, id, RequestStatus.REJECTED);
    }
}
