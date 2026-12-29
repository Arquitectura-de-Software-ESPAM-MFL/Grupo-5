import { BadRequestException, ForbiddenException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { AportesService } from '../aportes/aportes.service.js';
import { MetasService } from '../metas/metas.service.js';
import { Role } from '../users/users.entity.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class AdminService implements OnModuleInit {
    constructor(
        private readonly usersService: UsersService,
        private readonly metasService: MetasService,
        private readonly aportesService: AportesService,
    ) {}

    // Administrador inicial, solo para la demo
    onModuleInit() {
        this.usersService.createAdmin('admin@lavaca.com', 'Admin1234');
    }

    listUsers(adminId: number) {
        this.ensureAdmin(adminId);
        return this.usersService.getAllUsers();
    }

    setBlocked(adminId: number, userId: number, blocked: boolean) {
        this.ensureAdmin(adminId);
        const user = this.usersService.getAllUsers().find((u) => u.id === userId);
        if (!user) throw new NotFoundException('El usuario no existe');
        if (user.role === Role.ADMIN) throw new BadRequestException('No se puede bloquear a un administrador');
        return this.usersService.setBlocked(userId, blocked);
    }

    metrics(adminId: number) {
        this.ensureAdmin(adminId);
        const users = this.usersService.getAllUsers();
        return {
            users: users.length,
            blockedUsers: users.filter((u) => u.blocked).length,
            metas: this.metasService.findAll().length,
            approvedContributions: this.aportesService.findApproved().length,
        };
    }

    private ensureAdmin(id: number) {
        if (this.usersService.getActiveUser(id).role !== Role.ADMIN) {
            throw new ForbiddenException('Solo para administradores');
        }
    }
}
