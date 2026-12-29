import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { requireOneOf, requirePositive, requireText } from '../common/validation.js';
import { CreateMetaDto, UpdateMetaDto } from './meta.dto.js';
import { Currency, MetaEntity, MetaStatus } from './metas.entity.js';
import { NotificationType } from '../notifications/notifications.entity.js';
import { MetasRepository } from './metas.repository.js';
import { FriendsService } from '../friends/friends.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class MetasService {
    constructor(
        private readonly metasRepository: MetasRepository,
        private readonly usersService: UsersService,
        private readonly friendsService: FriendsService,
        private readonly notificationsService: NotificationsService,
    ) {}

    create(userId: number, dto: CreateMetaDto) {
        this.usersService.getActiveUser(userId);
        const meta = this.metasRepository.create({
            userId,
            name: requireText(dto.name, 'name'),
            description: requireText(dto.description, 'description'),
            imageUrl: dto.imageUrl ?? '',
            targetAmount: requirePositive(dto.targetAmount, 'targetAmount'),
            currency: requireOneOf(dto.currency, Object.values(Currency), 'currency'),
            deadline: this.futureDate(dto.deadline),
            status: requireOneOf(dto.status ?? MetaStatus.OPEN, [MetaStatus.OPEN, MetaStatus.DRAFT], 'status'),
        });
        return this.withProgress(meta);
    }

    list(userId: number) {
        this.usersService.getActiveUser(userId);
        return this.metasRepository
            .findAll()
            .filter((meta) => this.isMember(meta, userId))
            .map((meta) => this.withProgress(meta));
    }

    detail(userId: number, id: number) {
        return this.withProgress(this.getForMember(userId, id));
    }

    update(userId: number, id: number, dto: UpdateMetaDto) {
        const meta = this.getOwned(userId, id);
        const changes: Partial<MetaEntity> = {};

        if (dto.name !== undefined) changes.name = requireText(dto.name, 'name');
        if (dto.description !== undefined) changes.description = requireText(dto.description, 'description');
        if (dto.imageUrl !== undefined) changes.imageUrl = dto.imageUrl;
        if (dto.targetAmount !== undefined) changes.targetAmount = requirePositive(dto.targetAmount, 'targetAmount');
        if (dto.deadline !== undefined) changes.deadline = this.futureDate(dto.deadline);
        // Solo sirve para publicar un borrador o cancelar la vaca
        if (dto.status !== undefined) {
            changes.status = requireOneOf(dto.status, [MetaStatus.OPEN, MetaStatus.CANCELLED], 'status');
        }
        return this.withProgress(this.metasRepository.update(meta, changes));
    }

    invite(userId: number, id: number, friendIds: number[]) {
        const meta = this.getOwned(userId, id);
        const friends = this.friendsService.friendIds(userId);

        if (!Array.isArray(friendIds) || !friendIds.length || !friendIds.every((f) => friends.includes(f))) {
            throw new BadRequestException('Solo puedes invitar a tus amigos');
        }

        const added = [...new Set(friendIds)].filter((f) => !meta.participantIds.includes(f));
        this.metasRepository.update(meta, { participantIds: [...meta.participantIds, ...added] });
        for (const friendId of added) {
            this.notificationsService.notify(friendId, NotificationType.INVITATION, `Te invitaron a la vaca "${meta.name}"`);
        }
        return this.withProgress(meta);
    }

    close(userId: number, id: number) {
        const meta = this.getOwned(userId, id);
        if (meta.status !== MetaStatus.OPEN) {
            throw new BadRequestException('Solo se puede cerrar una vaca abierta');
        }
        const reached = meta.collected >= meta.targetAmount;
        if (!reached && meta.deadline > new Date()) {
            throw new BadRequestException('Aun no se alcanza la meta ni llega la fecha limite');
        }
        for (const participantId of meta.participantIds) {
            this.notificationsService.notify(participantId, NotificationType.CONFIRMATION, `La vaca "${meta.name}" fue cerrada`);
        }
        return this.withProgress(this.metasRepository.update(meta, { status: MetaStatus.CLOSED }));
    }

    share(userId: number, id: number) {
        const meta = this.getForMember(userId, id);
        return { link: `https://lavaca.app/vacas/${meta.id}`, message: `Aporta a la vaca "${meta.name}"` };
    }

    getForMember(userId: number, id: number) {
        this.usersService.getActiveUser(userId);
        const meta = this.findMeta(id);
        if (!this.isMember(meta, userId)) {
            throw new ForbiddenException('No participas en esta vaca');
        }
        return meta;
    }

    getOwned(userId: number, id: number) {
        this.usersService.getActiveUser(userId);
        const meta = this.findMeta(id);
        if (meta.userId !== userId) {
            throw new ForbiddenException('Solo el creador puede hacer esto');
        }
        if (meta.status === MetaStatus.CLOSED || meta.status === MetaStatus.CANCELLED) {
            throw new BadRequestException('La vaca ya esta cerrada o cancelada');
        }
        return meta;
    }

    // Lo usa el modulo de aportes al confirmar
    addAmount(meta: MetaEntity, amount: number) {
        const collected = Math.round((meta.collected + amount) * 100) / 100;
        this.metasRepository.update(meta, { collected });
    }

    findAll() {
        return this.metasRepository.findAll();
    }

    private withProgress(meta: MetaEntity) {
        const remaining = Math.max(0, Math.round((meta.targetAmount - meta.collected) * 100) / 100);
        return { ...meta, remaining };
    }

    private findMeta(id: number) {
        const meta = this.metasRepository.findById(id);
        if (!meta) throw new NotFoundException('La vaca no existe');
        return meta;
    }

    private isMember(meta: MetaEntity, userId: number) {
        return meta.userId === userId || meta.participantIds.includes(userId);
    }

    private futureDate(value: string) {
        const date = new Date(requireText(value, 'deadline'));
        if (Number.isNaN(date.getTime()) || date <= new Date()) {
            throw new BadRequestException('La fecha limite debe ser una fecha futura');
        }
        return date;
    }
}
