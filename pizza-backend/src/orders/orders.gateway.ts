import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtAuthGuard } from '../auth/guards/ws-jwt.guard';
import { OrdersService } from './orders.service';

@WebSocketGateway({
    cors: {
        origin: '*',
    },
})
export class OrdersGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    constructor(private readonly ordersService: OrdersService) { }

    handleConnection(client: Socket) {
        console.log(`Cliente conectado: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        console.log(`Cliente desconectado: ${client.id}`);
    }

    @SubscribeMessage('join_order')
    handleJoinOrder(client: Socket, orderId: string) {
        client.join(`order_${orderId}`);
        console.log(`Cliente ${client.id} se unió a la sala del pedido ${orderId}`);
    }

    @SubscribeMessage('join_kitchen')
    handleJoinKitchen(client: Socket) {
        client.join('kitchen_room');
        console.log(`Cocinero ${client.id} se unió a la sala de cocina`);
    }

    // Método para emitir alertas de nuevos pedidos a la cocina (se llamará desde el controlador/servicio)
    notifyNewOrder(order: any) {
        this.server.to('kitchen_room').emit('NEW_ORDER_ALERT', order);
    }

    // Método para emitir progreso al cliente
    notifyOrderProgress(orderId: string, progress: any) {
        this.server.to(`order_${orderId}`).emit('ORDER_PROGRESS', progress);
    }

    @SubscribeMessage('ACCEPT_ORDER')
    async handleAcceptOrder(client: Socket, payload: { orderId: string }) {
        // Cambiar el estado del pedido de PENDING a PREPARING
        const updatedOrder = await this.ordersService.updateStatus(payload.orderId, 'PREPARING' as any);

        // Notificar a la cocina (sincronizar entre tablets)
        this.server.to('kitchen_room').emit('ORDER_UPDATED', updatedOrder);

        // Notificar al cliente que su pedido ha sido aceptado
        this.server.to(`order_${payload.orderId}`).emit('ORDER_ACCEPTED', {
            orderId: payload.orderId,
            message: 'Tu pedido ha sido aceptado por la cocina',
            order: updatedOrder
        });

        console.log(`Pedido ${payload.orderId} aceptado por cocinero ${client.id}`);
    }

    @SubscribeMessage('UPDATE_STEP')
    async handleUpdateStep(client: Socket, payload: { orderId: string, step: string, status: string }) {
        const completed = payload.status === 'COMPLETED';
        const updatedOrder = await this.ordersService.updateStep(payload.orderId, payload.step, completed);

        // Si se completó el paso del horno, emitir evento de inicio de cronómetro
        if (payload.step === 'oven' && completed && updatedOrder.ovenEndTime) {
            console.log('🔥 Emitiendo OVEN_TIMER_START:', {
                orderId: payload.orderId,
                ovenStartTime: updatedOrder.ovenStartTime,
                ovenEndTime: updatedOrder.ovenEndTime,
                bakingMinutes: updatedOrder.pizza.bakingMinutes || 15
            });

            this.server.to('kitchen_room').emit('OVEN_TIMER_START', {
                orderId: payload.orderId,
                ovenStartTime: updatedOrder.ovenStartTime,
                ovenEndTime: updatedOrder.ovenEndTime,
                bakingMinutes: updatedOrder.pizza.bakingMinutes || 15
            });

            // También notificar al cliente
            this.server.to(`order_${payload.orderId}`).emit('OVEN_TIMER_START', {
                orderId: payload.orderId,
                ovenEndTime: updatedOrder.ovenEndTime,
                bakingMinutes: updatedOrder.pizza.bakingMinutes || 15
            });
        }

        // Notificar a la cocina (para sincronizar entre tablets si hay varias)
        this.server.to('kitchen_room').emit('ORDER_UPDATED', updatedOrder);

        // Notificar al cliente
        this.notifyOrderProgress(payload.orderId, {
            step: payload.step,
            status: payload.status,
            order: updatedOrder
        });

        if (updatedOrder.status === 'READY') {
            this.server.to(`order_${payload.orderId}`).emit('ORDER_READY', updatedOrder);
        }
    }
}
