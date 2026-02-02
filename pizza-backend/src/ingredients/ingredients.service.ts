import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ingredient } from './entities/ingredient.entity';

@Injectable()
export class IngredientsService {
    constructor(
        @InjectRepository(Ingredient)
        private readonly ingredientRepository: Repository<Ingredient>,
    ) { }

    async create(createIngredientDto: any) {
        const ingredient = this.ingredientRepository.create(createIngredientDto);
        return await this.ingredientRepository.save(ingredient);
    }

    async findAll() {
        return await this.ingredientRepository.find({
            order: { name: 'ASC' }
        });
    }

    async findOne(id: string) {
        const ingredient = await this.ingredientRepository.findOne({ where: { id } });
        if (!ingredient) throw new NotFoundException('Ingrediente no encontrado');
        return ingredient;
    }

    async update(id: string, updateIngredientDto: any) {
        const ingredient = await this.findOne(id);
        Object.assign(ingredient, updateIngredientDto);
        return await this.ingredientRepository.save(ingredient);
    }

    async remove(id: string) {
        const ingredient = await this.findOne(id);
        return await this.ingredientRepository.remove(ingredient);
    }

    // Método para descontar stock (usado en pedidos)
    async consume(id: string, quantity: number) {
        const ingredient = await this.findOne(id);
        ingredient.stock -= quantity;
        return await this.ingredientRepository.save(ingredient);
    }
}
