import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThanOrEqual, Repository } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { Pizza } from '../pizzas/entities/pizza.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class OrdersService {
    constructor(
        @InjectRepository(Order)
        private readonly ordersRepository: Repository<Order>,
        @InjectRepository(Pizza)
        private readonly pizzasRepository: Repository<Pizza>,
    ) { }

    async create(userId: string, pizzaId: string, quantity: number = 1): Promise<Order> {
        const pizza = await this.pizzasRepository.findOne({
            where: { id: pizzaId },
            relations: ['ingredients', 'ingredients.ingredient']
        });
        if (!pizza) throw new NotFoundException('Pizza no encontrada');

        // Inicializar pasos de la receta (5 pasos totales)
        const stepsProgress = {};
        stepsProgress['dough'] = false;
        stepsProgress['sauce'] = false;
        stepsProgress['topping'] = false;
        stepsProgress['oven'] = false;
        stepsProgress['packaging'] = false; // Nuevo paso de empaque

        const order = this.ordersRepository.create({
            client: { id: userId } as User,
            pizza: pizza,
            quantity,
            status: OrderStatus.PENDING,
            stepsProgress,
        });

        return this.ordersRepository.save(order);
    }

    async findAll(status?: OrderStatus | OrderStatus[], period?: 'day' | 'week' | 'month' | 'year'): Promise<Order[]> {
        const where: any = {};

        if (status) {
            if (Array.isArray(status)) {
                where.status = status.length > 0 ? In(status) : undefined;
            } else {
                where.status = status;
            }
        }

        if (period) {
            const now = new Date();
            let startDate = new Date();

            if (period === 'day') {
                startDate.setHours(0, 0, 0, 0);
            } else if (period === 'week') {
                startDate.setDate(now.getDate() - 7);
            } else if (period === 'month') {
                startDate.setMonth(now.getMonth() - 1);
            } else if (period === 'year') {
                startDate.setFullYear(now.getFullYear() - 1);
            }

            where.createdAt = MoreThanOrEqual(startDate);
        }

        return this.ordersRepository.find({
            where,
            relations: ['client', 'pizza'],
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(id: string): Promise<Order> {
        const order = await this.ordersRepository.findOne({
            where: { id },
            relations: ['client', 'pizza'],
        });
        if (!order) throw new NotFoundException('Pedido no encontrado');
        return order;
    }

    async updateStatus(id: string, status: OrderStatus): Promise<Order> {
        const order = await this.findOne(id);
        order.status = status;
        return this.ordersRepository.save(order);
    }

    async updateStep(id: string, step: string, completed: boolean): Promise<Order> {
        const order = await this.findOne(id);

        // Forzar nueva referencia para que TypeORM detecte el cambio en JSONB
        const newStepsProgress = { ...(order.stepsProgress || {}) };
        newStepsProgress[step] = completed;
        order.stepsProgress = newStepsProgress;

        // Si se completa el paso de horno, calcular tiempo de finalización
        if (step === 'oven' && completed) {
            const now = new Date();
            order.ovenStartTime = now;

            // Calcular tiempo de finalización basado en bakingMinutes de la pizza
            const bakingMinutes = order.pizza.bakingMinutes || 15;
            order.ovenEndTime = new Date(now.getTime() + bakingMinutes * 60000);

            console.log(`🔥 Horno iniciado para pedido ${id}:`);
            console.log(`   - Inicio: ${order.ovenStartTime}`);
            console.log(`   - Fin: ${order.ovenEndTime}`);
            console.log(`   - Minutos: ${bakingMinutes}`);

            // No marcar como READY, solo cambiar a PREPARING si estaba PENDING
            if (order.status === OrderStatus.PENDING) {
                order.status = OrderStatus.PREPARING;
            }
        }
        // Solo marcar como READY cuando se completa el empaque
        else if (step === 'packaging' && completed) {
            order.status = OrderStatus.READY;
        }
        // Para otros pasos, solo cambiar a PREPARING si estaba PENDING
        else if (order.status === OrderStatus.PENDING) {
            order.status = OrderStatus.PREPARING;
        }

        return this.ordersRepository.save(order);
    }
}
