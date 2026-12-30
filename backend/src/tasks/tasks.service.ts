import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateTaskDto, user: any) {
    return this.prisma.task.create({ data: { ...dto, userId: user.id } });
  }

  findAll(user: any) {
    return this.prisma.task.findMany({
      where: user.role === 'ADMIN' ? {} : { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, user: any) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    this.assertOwnerOrAdmin(task, user);
    return task;
  }

  async update(id: string, dto: UpdateTaskDto, user: any) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    this.assertOwnerOrAdmin(task, user);
    return this.prisma.task.update({ where: { id }, data: dto });
  }

  async remove(id: string, user: any) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    this.assertOwnerOrAdmin(task, user);
    await this.prisma.task.delete({ where: { id } });
    return { message: 'Task deleted' };
  }

  private assertOwnerOrAdmin(task: { userId: string }, user: any) {
    if (task.userId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You cannot access another user’s task');
    }
  }
}
