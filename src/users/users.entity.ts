export enum Role {
    USER = 'usuario',
    ADMIN = 'administrador',
}

export type AuthProvider = 'local' | 'google' | 'apple';

export class UsersEntity {
    id: number;
    name: string;
    lastName: string;
    identificationNumber: string;
    email: string;
    password: string;
    photoUrl: string; // By default null o vacio
    blocked: boolean; // By default false
    role: Role; // By default USER
    provider: AuthProvider;
    createdAt: Date;
    updatedAt: Date;
}