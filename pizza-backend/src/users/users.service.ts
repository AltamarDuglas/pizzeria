import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './entities/user.entity';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
    ) { }

    async create(userData: Partial<User>): Promise<User> {
        const user = this.usersRepository.create(userData);
        return this.usersRepository.save(user);
    }

    async findAll(): Promise<User[]> {
        return this.usersRepository.find({
            order: { name: 'ASC' }
        });
    }

    async findOneByEmail(email: string): Promise<User | null> {
        return this.usersRepository.findOne({ where: { email } });
    }

    async findOneById(id: string): Promise<User | null> {
        return this.usersRepository.findOne({ where: { id } });
    }

    async updateRole(id: string, role: UserRole): Promise<User> {
        const user = await this.findOneById(id);
        if (!user) throw new NotFoundException('Usuario no encontrado');

        user.role = role;
        return this.usersRepository.save(user);
    }

    async toggleStatus(id: string): Promise<User> {
        const user = await this.findOneById(id);
        if (!user) throw new NotFoundException('Usuario no encontrado');

        user.isActive = !user.isActive;
        return this.usersRepository.save(user);
    }

    async remove(id: string): Promise<void> {
        const user = await this.findOneById(id);
        if (!user) throw new NotFoundException('Usuario no encontrado');

        // Evitar que el admin se borre a sí mismo por accidente si quisiéramos, 
        // pero por ahora sigo el plan de permitir borrar usuarios.
        await this.usersRepository.remove(user);
    }

    async updateXp(id: string, amount: number): Promise<User> {
        const user = await this.findOneById(id);
        if (!user) throw new NotFoundException('Usuario no encontrado');

        user.xp = amount;

        // Recalcular nivel basado en la escala de 15 XP
        if (user.xp >= 15) user.level = 5;
        else if (user.xp >= 11) user.level = 4;
        else if (user.xp >= 7) user.level = 3;
        else if (user.xp >= 3) user.level = 2;
        else user.level = 1;

        return this.usersRepository.save(user);
    }

    async addXp(id: string, amount: number): Promise<User> {

        const user = await this.findOneById(id);
        if (!user) throw new NotFoundException('Usuario no encontrado');

        user.xp = (user.xp || 0) + amount;

        // Lógica de niveles sincronizada con frontend (Escala de 15 XP):
        // Level 1: 0 XP (Pizza-Amigo)
        // Level 2: 3 XP (Pizza-Lover)
        // Level 3: 7 XP (Pizza-VIP)
        // Level 4: 11 XP (Pizza-Star)
        // Level 5: 15 XP (Pizza-Legend)
        if (user.xp >= 15) user.level = 5;
        else if (user.xp >= 11) user.level = 4;
        else if (user.xp >= 7) user.level = 3;
        else if (user.xp >= 3) user.level = 2;
        else user.level = 1;

        return this.usersRepository.save(user);
    }
}
