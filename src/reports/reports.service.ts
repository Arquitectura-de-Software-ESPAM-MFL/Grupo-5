import { Injectable } from '@nestjs/common';
import { AportesService } from '../aportes/aportes.service.js';
import { MetaStatus } from '../metas/metas.entity.js';
import { MetasService } from '../metas/metas.service.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class ReportsService {
    constructor(
        private readonly metasService: MetasService,
        private readonly aportesService: AportesService,
        private readonly usersService: UsersService,
    ) {}

    // Vacas del usuario cuya fecha limite cae en el mes actual
    monthlyMetas(userId: number) {
        this.usersService.getActiveUser(userId);
        const now = new Date();
        return this.metasService.findAll().filter(
            (meta) =>
                (meta.userId === userId || meta.participantIds.includes(userId)) &&
                meta.deadline.getMonth() === now.getMonth() &&
                meta.deadline.getFullYear() === now.getFullYear(),
        );
    }

    // Se separa por moneda porque no se pueden sumar montos de monedas distintas
    topContributors(userId: number) {
        this.usersService.getActiveUser(userId);
        const totals = new Map<string, { userId: number; currency: string; total: number }>();

        for (const aporte of this.aportesService.findApproved()) {
            const { currency } = this.metasService.findAll().find((m) => m.id === aporte.metaId)!;
            const key = `${currency}-${aporte.userId}`;
            const entry = totals.get(key) ?? { userId: aporte.userId, currency, total: 0 };
            entry.total = Math.round((entry.total + aporte.amount) * 100) / 100;
            totals.set(key, entry);
        }

        const sorted = [...totals.values()].sort((a, b) => b.total - a.total);
        const users = this.usersService.getAllUsers();
        return sorted
            .filter((entry, i) => sorted.findIndex((e) => e.currency === entry.currency) === i)
            .map((entry) => ({ ...entry, name: users.find((u) => u.id === entry.userId)?.name }));
    }

    summary(userId: number) {
        this.usersService.getActiveUser(userId);
        const metas = this.metasService.findAll().filter((m) => m.userId === userId || m.participantIds.includes(userId));
        const collected: Record<string, number> = {};
        for (const meta of metas) {
            collected[meta.currency] = Math.round(((collected[meta.currency] ?? 0) + meta.collected) * 100) / 100;
        }
        return {
            total: metas.length,
            open: metas.filter((m) => m.status === MetaStatus.OPEN).length,
            closed: metas.filter((m) => m.status === MetaStatus.CLOSED).length,
            collected,
        };
    }
}
