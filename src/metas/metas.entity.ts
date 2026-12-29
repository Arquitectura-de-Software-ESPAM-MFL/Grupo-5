export enum MetaStatus {
    DRAFT = 'borrador',
    OPEN = 'abierto',
    CLOSED = 'cerrado',
    CANCELLED = 'cancelada',
}

export enum Currency {
    USD = 'USD',
    COP = 'COP',
    MX = 'MX',
    EUR = 'EUR',
}

export class MetaEntity {
    id: number;
    userId: number; // creador
    name: string;
    description: string;
    imageUrl: string;
    targetAmount: number;
    currency: Currency;
    collected: number;
    deadline: Date;
    status: MetaStatus;
    participantIds: number[];
    createdAt: Date;
    updatedAt: Date;
}
