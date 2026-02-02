import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Pizza } from '../../pizzas/entities/pizza.entity';
import { Ingredient } from '../../ingredients/entities/ingredient.entity';

@Entity('pizza_ingredients')
export class PizzaIngredient {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Pizza, { onDelete: 'CASCADE' })
    pizza: Pizza;

    @ManyToOne(() => Ingredient, { onDelete: 'CASCADE' })
    ingredient: Ingredient;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    quantity: number;
}
