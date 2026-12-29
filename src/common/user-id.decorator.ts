import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

// Simula la sesion: el usuario que hace la peticion llega en el header x-user-id
export const UserId = createParamDecorator((_data: unknown, context: ExecutionContext) => {
    const id = Number(context.switchToHttp().getRequest().headers['x-user-id']);
    if (!Number.isInteger(id) || id <= 0) {
        throw new UnauthorizedException('Falta el header x-user-id');
    }
    return id;
});
