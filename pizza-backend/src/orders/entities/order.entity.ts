import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Pizza } from '../../pizzas/entities/pizza.entity';

export enum OrderStatus {
    PENDING = 'PENDING',
    PREPARING = 'PREPARING',
    READY = 'READY',
    DELIVERED = 'DELIVERED',
    CANCELLED = 'CANCELLED',
}

@Entity('orders')
export class Order {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User)
    client: User;

    @ManyToOne(() => Pizza)
    pizza: Pizza;

    @Column({ default: 1 })
    quantity: number;

    @Column({
        type: 'enum',
        enum: OrderStatus,
        default: OrderStatus.PENDING,
    })
    status: OrderStatus;

    @Column({ type: 'jsonb', nullable: true })
    stepsProgress: Record<string, boolean>; // p.ej. { "dough": true, "sauce": false, "topping": false, "oven": false, "packaging": false }

    @Column({ type: 'timestamp', nullable: true })
    ovenStartTime: Date; // Cuándo se inició el horneado

    @Column({ type: 'timestamp', nullable: true })
    ovenEndTime: Date; // Cuándo debería terminar el horneado

    @CreateDateColumn()
    createdAt: Date;
}
