import { BadRequestException } from '@nestjs/common';

export function requireText(value: unknown, field: string): string {
    if (typeof value !== 'string' || !value.trim()) {
        throw new BadRequestException(`El campo ${field} es obligatorio`);
    }
    return value.trim();
}

export function requirePositive(value: unknown, field: string): number {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
        throw new BadRequestException(`El campo ${field} debe ser un numero mayor a 0`);
    }
    return value;
}

export function requireOneOf<T extends string>(value: unknown, options: T[], field: string): T {
    if (!options.includes(value as T)) {
        throw new BadRequestException(`El campo ${field} debe ser: ${options.join(', ')}`);
    }
    return value as T;
}
