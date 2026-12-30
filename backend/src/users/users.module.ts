import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RolesGuard } from '../auth/roles.guard';
import { UsersController } from './users.controller';

@Module({ controllers: [UsersController], providers: [PrismaService, RolesGuard] })
export class UsersModule {}
