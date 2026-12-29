import { Currency, MetaStatus } from './metas.entity.js';

export class CreateMetaDto {
    name: string;
    description: string;
    imageUrl?: string;
    targetAmount: number;
    currency: Currency;
    deadline: string;
    status?: MetaStatus;
}

export class UpdateMetaDto {
    name?: string;
    description?: string;
    imageUrl?: string;
    targetAmount?: number;
    deadline?: string;
    status?: MetaStatus;
}

export class InviteDto {
    friendIds: number[];
}
