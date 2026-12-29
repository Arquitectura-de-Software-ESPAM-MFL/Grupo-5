import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { requireText } from '../common/validation.js';
import { LoginDto } from './login.dto.js';
import { RegisterDto, SocialLoginDto } from './register.dto.js';
import { UpdateProfileDto } from './update-profile.dto.js';
import { AuthProvider, Role, UsersEntity } from './users.entity.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
    constructor(private readonly usersRepository: UsersRepository) {}

    register(dto: RegisterDto) {
        const email = requireText(dto.email, 'email').toLowerCase();
        if (this.usersRepository.findByEmail(email)) {
            throw new BadRequestException('El registro no pudo ser completado, el email ya esta en uso');
        }

        const user = this.usersRepository.create({
            name: requireText(dto.name, 'name'),
            lastName: requireText(dto.lastName, 'lastName'),
            identificationNumber: requireText(dto.identificationNumber, 'identificationNumber'),
            email,
            password: this.hash(this.validPassword(dto.password)),
            provider: 'local',
        });
        return this.toResponse(user);
    }

    login(dto: LoginDto) {
        const user = this.findActiveByEmail(dto.email);
        const password = requireText(dto.password, 'password');
        const [salt, hash] = user.password.split(':');

        if (!hash || !timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(password, salt, 32))) {
            throw new BadRequestException('La contraseña es incorrecta');
        }
        return this.toResponse(user);
    }

    // Registro social simulado: no se valida el token con Google o Apple
    socialLogin(provider: AuthProvider, dto: SocialLoginDto) {
        const email = requireText(dto.email, 'email').toLowerCase();
        const existing = this.usersRepository.findByEmail(email);

        if (existing) {
            if (existing.provider !== provider) {
                throw new BadRequestException('El email ya esta registrado con otro metodo');
            }
            return this.toResponse(this.findActiveByEmail(email));
        }

        const user = this.usersRepository.create({
            name: requireText(dto.name, 'name'),
            lastName: requireText(dto.lastName, 'lastName'),
            identificationNumber: '',
            email,
            password: '',
            provider,
        });
        return this.toResponse(user);
    }

    // Sin servicio de correo, la clave temporal se devuelve en la respuesta (solo para la demo)
    resetPassword(email: string) {
        const user = this.findActiveByEmail(email);
        const temporaryPassword = randomBytes(6).toString('hex');
        this.usersRepository.update(user, { password: this.hash(temporaryPassword) });
        return { temporaryPassword };
    }

    updateProfile(userId: number, dto: UpdateProfileDto) {
        const user = this.getActiveUser(userId);
        const changes: Partial<UsersEntity> = {};

        for (const field of ['name', 'lastName', 'identificationNumber', 'photoUrl'] as const) {
            if (dto[field] !== undefined) changes[field] = requireText(dto[field], field);
        }
        if (dto.email !== undefined) {
            const email = requireText(dto.email, 'email').toLowerCase();
            const owner = this.usersRepository.findByEmail(email);
            if (owner && owner.id !== userId) {
                throw new BadRequestException('El email ya esta en uso');
            }
            changes.email = email;
        }
        return this.toResponse(this.usersRepository.update(user, changes));
    }

    getAllUsers() {
        return this.usersRepository.findAll().map((user) => this.toResponse(user));
    }

    getUserByEmail(email: string) {
        const user = this.usersRepository.findByEmail(email.toLowerCase());
        if (!user) throw new NotFoundException('El usuario no existe');
        return this.toResponse(user);
    }

    createAdmin(email: string, password: string) {
        const user = this.usersRepository.create({
            name: 'Admin',
            lastName: 'LaVaca',
            identificationNumber: '',
            email,
            password: this.hash(password),
            provider: 'local',
        });
        this.usersRepository.update(user, { role: Role.ADMIN });
    }

    setBlocked(id: number, blocked: boolean) {
        const user = this.usersRepository.findById(id);
        if (!user) throw new NotFoundException('El usuario no existe');
        return this.toResponse(this.usersRepository.update(user, { blocked }));
    }

    // Lo usan los demas servicios: el usuario debe existir y no estar bloqueado
    getActiveUser(id: number) {
        return this.ensureActive(this.usersRepository.findById(id));
    }

    private findActiveByEmail(email: string) {
        return this.ensureActive(this.usersRepository.findByEmail(requireText(email, 'email').toLowerCase()));
    }

    private ensureActive(user: UsersEntity | undefined) {
        if (!user) throw new NotFoundException('El usuario no existe');
        if (user.blocked) throw new BadRequestException('El usuario esta bloqueado');
        return user;
    }

    private validPassword(password: string) {
        if (typeof password !== 'string' || password.length < 8) {
            throw new BadRequestException('La contraseña debe tener al menos 8 caracteres');
        }
        return password;
    }

    private hash(password: string) {
        const salt = randomBytes(16).toString('hex');
        return `${salt}:${scryptSync(password, salt, 32).toString('hex')}`;
    }

    private toResponse({ password, ...user }: UsersEntity) {
        return user;
    }
}
