import { Controller, Get, Post, Body, Patch, Param, UseGuards, Req, Query } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrderStatus } from './entities/order.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrdersGateway } from './orders.gateway';

@Controller('orders')
export class OrdersController {
    constructor(
        private readonly ordersService: OrdersService,
        private readonly ordersGateway: OrdersGateway,
    ) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    async create(@Body() createOrderDto: { pizzaId: string; quantity: number }, @Req() req: any) {
        const userId = req.user.id;
        const order = await this.ordersService.create(userId, createOrderDto.pizzaId, createOrderDto.quantity);

        // Notificar a la cocina vía WebSockets
        this.ordersGateway.notifyNewOrder(order);

        return order;
    }

    @Get()
    @UseGuards(JwtAuthGuard)
    findAll(
        @Query('status') status?: OrderStatus | OrderStatus[],
        @Query('period') period?: 'day' | 'week' | 'month' | 'year'
    ) {
        return this.ordersService.findAll(status, period);
    }

    @Get('my-active')
    @UseGuards(JwtAuthGuard)
    async getMyActiveOrders(@Req() req: any) {
        // Obtener pedidos activos (PENDING, PREPARING) del usuario actual
        const userId = req.user.id;
        const allOrders = await this.ordersService.findAll([OrderStatus.PENDING, OrderStatus.PREPARING]);
        // Filtrar solo los pedidos del usuario actual
        return allOrders.filter(order => order.client.id === userId);
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    findOne(@Param('id') id: string) {
        return this.ordersService.findOne(id);
    }

    @Patch(':id/status')
    @UseGuards(JwtAuthGuard)
    async updateStatus(@Param('id') id: string, @Body('status') status: OrderStatus) {
        const order = await this.ordersService.updateStatus(id, status);

        // Notificar al cliente del cambio de estado general
        this.ordersGateway.notifyOrderProgress(id, { status: order.status, order });

        return order;
    }
}
