import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

@Injectable()
export class WsJwtAuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {
            const client: Socket = context.switchToWs().getClient<Socket>();
            const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.split(' ')[1];

            if (!token) {
                throw new WsException('Token no proporcionado');
            }

            const payload = await this.jwtService.verifyAsync(token);
            // Adjuntar el usuario al socket para uso posterior
            client.data.user = payload;

            return true;
        } catch (err) {
            throw new WsException('No autorizado');
        }
    }
}
