import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { PizzasService } from './pizzas.service';
import { Pizza } from './entities/pizza.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CreatePizzaDto } from './dto/create-pizza.dto';

@Controller('pizzas')
export class PizzasController {
    constructor(private readonly pizzasService: PizzasService) { }

    @Get()
    findAll() {
        return this.pizzasService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.pizzasService.findOne(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    create(@Body() pizzaData: CreatePizzaDto) {
        return this.pizzasService.create(pizzaData);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    update(@Param('id') id: string, @Body() pizzaData: Partial<CreatePizzaDto>) {
        return this.pizzasService.update(id, pizzaData);
    }

    @Post('upload')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads',
            filename: (req, file, cb) => {
                const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
                return cb(null, `${randomName}${extname(file.originalname)}`);
            }
        })
    }))
    uploadFile(@UploadedFile() file: any) {
        if (!file) throw new BadRequestException('No se subió ningún archivo');
        return { url: `/uploads/${file.filename}` };
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    remove(@Param('id') id: string) {
        return this.pizzasService.remove(id);
    }
}
