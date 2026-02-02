import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pizza } from './entities/pizza.entity';
import { PizzaIngredient } from '../ingredients/entities/pizza-ingredient.entity';
import { PizzasService } from './pizzas.service';
import { PizzasController } from './pizzas.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Pizza, PizzaIngredient])],
  providers: [PizzasService],
  controllers: [PizzasController],
  exports: [PizzasService, TypeOrmModule],
})
export class PizzasModule { }
