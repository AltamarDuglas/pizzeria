import { Controller, Post, Body, UseGuards, Request, Get, Patch, Param, UnauthorizedException, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from './entities/user.entity';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Request() req) {
        return this.usersService.findOneById(req.user.id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Get()
    @Roles(UserRole.ADMIN)
    findAll() {
        return this.usersService.findAll();
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Patch(':id/role')
    @Roles(UserRole.ADMIN)
    updateRole(@Param('id') id: string, @Body('role') role: UserRole) {
        return this.usersService.updateRole(id, role);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Patch(':id/status')
    @Roles(UserRole.ADMIN)
    toggleStatus(@Param('id') id: string) {
        return this.usersService.toggleStatus(id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Delete(':id')
    @Roles(UserRole.ADMIN)
    remove(@Param('id') id: string) {
        return this.usersService.remove(id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Patch(':id/xp')
    @Roles(UserRole.ADMIN)
    async updateXp(@Param('id') id: string, @Body('xp') xp: number) {
        return this.usersService.updateXp(id, xp);
    }

    @UseGuards(JwtAuthGuard)
    @Post('add-xp')

    async addXp(@Request() req, @Body('amount') amount: number) {
        if (!req.user.id) throw new UnauthorizedException('Usuario no identificado');
        return this.usersService.addXp(req.user.id, amount);
    }
}
