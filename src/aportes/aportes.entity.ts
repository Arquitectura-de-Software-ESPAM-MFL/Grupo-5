export enum ContributionMethod {
    TRANSFER = 'TRANSFERENCIA',
    CASH = 'EFECTIVO',
    CARD = 'TARJETA',
}

export enum ContributionStatus {
    APPROVED = 'APROBADO',
    REJECTED = 'RECHAZADO',
    IN_REVIEW = 'EN_REVISION',
}

export class AporteEntity {
    id: number;
    metaId: number;
    userId: number;
    amount: number;
    method: ContributionMethod;
    status: ContributionStatus;
    createdAt: Date;
    updatedAt: Date;
}
