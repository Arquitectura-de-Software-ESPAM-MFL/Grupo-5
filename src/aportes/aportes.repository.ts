import { InMemoryStore } from '../common/in-memory-store.js';
import { Injectable } from '@nestjs/common';
import { AporteEntity, ContributionStatus } from './aportes.entity.js';

export type NewAporte = Pick<AporteEntity, 'metaId' | 'userId' | 'amount' | 'method'>;

@Injectable()
export class AportesRepository {
    constructor(private readonly store: InMemoryStore) {}

    create(data: NewAporte) {
        const aporte: AporteEntity = {
            ...data,
            id: this.store.aportes.length + 1,
            status: ContributionStatus.IN_REVIEW,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.store.aportes.push(aporte);
        return aporte;
    }

    findAll() {
        return this.store.aportes;
    }

    findById(id: number) {
        return this.store.aportes.find((a) => a.id === id);
    }

    findByMeta(metaId: number) {
        return this.store.aportes.filter((a) => a.metaId === metaId);
    }

    updateStatus(aporte: AporteEntity, status: ContributionStatus) {
        return Object.assign(aporte, { status, updatedAt: new Date() });
    }
}
