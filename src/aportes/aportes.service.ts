import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { requireOneOf, requirePositive } from '../common/validation.js';
import { CreateAporteDto } from './create-aporte.dto.js';
import { ContributionMethod, ContributionStatus } from './aportes.entity.js';
import { MetaStatus } from '../metas/metas.entity.js';
import { NotificationType } from '../notifications/notifications.entity.js';
import { AportesRepository } from './aportes.repository.js';
import { MetasService } from '../metas/metas.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';

@Injectable()
export class AportesService {
    constructor(
        private readonly aportesRepository: AportesRepository,
        private readonly metasService: MetasService,
        private readonly notificationsService: NotificationsService,
    ) {}

    create(userId: number, dto: CreateAporteDto) {
        const meta = this.metasService.getForMember(userId, dto.metaId);
        if (meta.status !== MetaStatus.OPEN || meta.deadline <= new Date()) {
            throw new BadRequestException('La vaca no recibe aportes');
        }

        const aporte = this.aportesRepository.create({
            metaId: meta.id,
            userId,
            amount: requirePositive(dto.amount, 'amount'),
            method: requireOneOf(dto.method, Object.values(ContributionMethod), 'method'),
        });
        this.notificationsService.notify(meta.userId, NotificationType.CONFIRMATION, `Tienes un aporte por confirmar en "${meta.name}"`);
        return aporte;
    }

    findApproved() {
        return this.aportesRepository.findAll().filter((a) => a.status === ContributionStatus.APPROVED);
    }

    listByMeta(userId: number, metaId: number) {
        this.metasService.getForMember(userId, metaId);
        return this.aportesRepository.findByMeta(metaId);
    }

    // El creador confirma cuando recibe el dinero, o rechaza
    review(userId: number, id: number, status: ContributionStatus) {
        const aporte = this.aportesRepository.findById(id);
        if (!aporte) throw new NotFoundException('El aporte no existe');

        const meta = this.metasService.getOwned(userId, aporte.metaId);
        if (aporte.status !== ContributionStatus.IN_REVIEW) {
            throw new BadRequestException('El aporte ya fue revisado');
        }

        const before = meta.collected;
        this.aportesRepository.updateStatus(aporte, status);

        if (status === ContributionStatus.REJECTED) {
            this.notificationsService.notify(aporte.userId, NotificationType.CONFIRMATION, `Tu aporte en "${meta.name}" fue rechazado`);
            return aporte;
        }

        this.metasService.addAmount(meta, aporte.amount);
        const members = [meta.userId, ...meta.participantIds];
        const reached = before < meta.targetAmount && meta.collected >= meta.targetAmount;
        for (const memberId of members) {
            this.notificationsService.notify(memberId, NotificationType.CONFIRMATION, `Nuevo aporte de ${aporte.amount} ${meta.currency} en "${meta.name}"`);
            if (reached) {
                this.notificationsService.notify(memberId, NotificationType.CONFIRMATION, `La vaca "${meta.name}" alcanzo la meta`);
            }
        }
        return aporte;
    }
}
