import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pizza } from './entities/pizza.entity';
import { PizzaIngredient } from '../ingredients/entities/pizza-ingredient.entity';

@Injectable()
export class PizzasService {
    constructor(
        @InjectRepository(Pizza)
        private pizzasRepository: Repository<Pizza>,
        @InjectRepository(PizzaIngredient)
        private pizzaIngredientRepository: Repository<PizzaIngredient>,
    ) { }

    async findAll(): Promise<any[]> {
        // Obtenemos las pizzas con sus ingredientes
        const pizzas = await this.pizzasRepository.find();
        const pizzasWithIngredients = await Promise.all(
            pizzas.map(async (pizza) => {
                const ingredients = await this.pizzaIngredientRepository.find({
                    where: { pizza: { id: pizza.id } },
                    relations: ['ingredient'],
                });
                return { ...pizza, ingredients };
            })
        );
        return pizzasWithIngredients;
    }

    async findOne(id: string): Promise<any> {
        const pizza = await this.pizzasRepository.findOne({ where: { id } });
        if (!pizza) throw new NotFoundException(`Pizza con ID ${id} no encontrada`);

        const ingredients = await this.pizzaIngredientRepository.find({
            where: { pizza: { id: pizza.id } },
            relations: ['ingredient'],
        });

        return { ...pizza, ingredients };
    }

    async create(pizzaData: any): Promise<Pizza> {
        const { ingredients, ...rest } = pizzaData;

        const pizza = this.pizzasRepository.create(rest as Partial<Pizza>);
        const savedPizza = await this.pizzasRepository.save(pizza);

        if (ingredients && Array.isArray(ingredients)) {
            for (const item of ingredients) {
                const pizzaIngredient = this.pizzaIngredientRepository.create({
                    pizza: savedPizza,
                    ingredient: { id: item.ingredientId },
                    quantity: item.quantity,
                });
                await this.pizzaIngredientRepository.save(pizzaIngredient);
            }
        }

        return savedPizza;
    }

    async update(id: string, pizzaData: any): Promise<Pizza> {
        const { ingredients, ...rest } = pizzaData;
        const pizza = await this.pizzasRepository.findOne({ where: { id } });
        if (!pizza) throw new NotFoundException('Pizza no encontrada');

        Object.assign(pizza, rest);
        const savedPizza = await this.pizzasRepository.save(pizza);

        if (ingredients && Array.isArray(ingredients)) {
            // Limpia los ingredientes antiguos antes de guardar los nuevos (Simplificación)
            await this.pizzaIngredientRepository.delete({ pizza: { id: savedPizza.id } });

            for (const item of ingredients) {
                const pizzaIngredient = this.pizzaIngredientRepository.create({
                    pizza: savedPizza,
                    ingredient: { id: item.ingredientId },
                    quantity: item.quantity,
                });
                await this.pizzaIngredientRepository.save(pizzaIngredient);
            }
        }

        return savedPizza;
    }

    async remove(id: string): Promise<void> {
        console.log(`[PizzasService] Intentando eliminar pizza ID: ${id}`);
        const pizza = await this.pizzasRepository.findOne({ where: { id } });

        if (!pizza) {
            console.error(`[PizzasService] Pizza con ID ${id} no encontrada`);
            throw new NotFoundException('Pizza no encontrada');
        }

        try {
            console.log(`[PizzasService] Eliminando ingredientes asociados (Receta) para pizza: ${pizza.name}`);
            const deleteIngredientsResult = await this.pizzaIngredientRepository.delete({ pizza: { id: pizza.id } });
            console.log(`[PizzasService] Resultado eliminación ingredientes:`, deleteIngredientsResult);

            console.log(`[PizzasService] Procediendo a borrar la pizza de la base de datos...`);
            await this.pizzasRepository.remove(pizza);
            console.log(`[PizzasService] Pizza borrada con éxito.`);
        } catch (error) {
            console.error(`[PizzasService] ERROR CRÁTICO al eliminar pizza:`, error);
            throw error;
        }
    }
}
