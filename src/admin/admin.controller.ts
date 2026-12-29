import { Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { UserId } from '../common/user-id.decorator.js';
import { AdminService } from './admin.service.js';

@Controller('admin')
export class AdminController {
    constructor(private readonly adminService: AdminService) {}

    @Get('users')
    listUsers(@UserId() adminId: number) {
        return this.adminService.listUsers(adminId);
    }

    @Patch('users/:id/block')
    block(@UserId() adminId: number, @Param('id', ParseIntPipe) id: number) {
        return this.adminService.setBlocked(adminId, id, true);
    }

    @Patch('users/:id/unblock')
    unblock(@UserId() adminId: number, @Param('id', ParseIntPipe) id: number) {
        return this.adminService.setBlocked(adminId, id, false);
    }

    @Get('metrics')
    metrics(@UserId() adminId: number) {
        return this.adminService.metrics(adminId);
    }
}
