import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { IngredientsService } from './ingredients.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('ingredients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class IngredientsController {
    constructor(private readonly ingredientsService: IngredientsService) { }

    @Post()
    @Roles(UserRole.ADMIN)
    create(@Body() createIngredientDto: any) {
        return this.ingredientsService.create(createIngredientDto);
    }

    @Get()
    @Roles(UserRole.ADMIN)
    findAll() {
        return this.ingredientsService.findAll();
    }

    @Get(':id')
    @Roles(UserRole.ADMIN)
    findOne(@Param('id') id: string) {
        return this.ingredientsService.findOne(id);
    }

    @Patch(':id')
    @Roles(UserRole.ADMIN)
    update(@Param('id') id: string, @Body() updateIngredientDto: any) {
        return this.ingredientsService.update(id, updateIngredientDto);
    }

    @Delete(':id')
    @Roles(UserRole.ADMIN)
    remove(@Param('id') id: string) {
        return this.ingredientsService.remove(id);
    }
}
