import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('ingredients')
export class Ingredient {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column()
    unit: string; // kg, g, l, ml, unidad

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    cost: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    stock: number;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    minStock: number;
}
