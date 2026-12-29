import { InMemoryStore } from '../common/in-memory-store.js';
import { Injectable } from '@nestjs/common';
import { MetaEntity } from './metas.entity.js';

export type NewMeta = Omit<MetaEntity, 'id' | 'collected' | 'participantIds' | 'createdAt' | 'updatedAt'>;

@Injectable()
export class MetasRepository {
    constructor(private readonly store: InMemoryStore) {}

    create(data: NewMeta) {
        const meta: MetaEntity = {
            ...data,
            id: this.store.metas.length + 1,
            collected: 0,
            participantIds: [],
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.store.metas.push(meta);
        return meta;
    }

    findAll() {
        return this.store.metas;
    }

    findById(id: number) {
        return this.store.metas.find((meta) => meta.id === id);
    }

    update(meta: MetaEntity, changes: Partial<MetaEntity>) {
        return Object.assign(meta, changes, { updatedAt: new Date() });
    }
}
