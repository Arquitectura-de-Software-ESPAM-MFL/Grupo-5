import { ContributionMethod } from './aportes.entity.js';

export class CreateAporteDto {
    metaId: number;
    amount: number;
    method: ContributionMethod;
}
