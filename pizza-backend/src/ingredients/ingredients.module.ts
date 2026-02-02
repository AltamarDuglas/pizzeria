import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IngredientsService } from './ingredients.service';
import { IngredientsController } from './ingredients.controller';
import { Ingredient } from './entities/ingredient.entity';
import { PizzaIngredient } from './entities/pizza-ingredient.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Ingredient, PizzaIngredient])],
    controllers: [IngredientsController],
    providers: [IngredientsService],
    exports: [IngredientsService, TypeOrmModule],
})
export class IngredientsModule { }
