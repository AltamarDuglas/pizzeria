import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { PizzaIngredient } from '../../ingredients/entities/pizza-ingredient.entity';

@Entity('pizzas')
export class Pizza {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column({ type: 'text' })
    description: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    price: number;

    @Column({ default: 1 })
    xpValue: number;

    @Column({ nullable: true })
    imageUrl: string;

    @Column({ default: 15 })
    bakingMinutes: number; // Tiempo de horneado en minutos

    @OneToMany(() => PizzaIngredient, (pizzaIngredient) => pizzaIngredient.pizza, { cascade: true })
    ingredients: PizzaIngredient[];
}
