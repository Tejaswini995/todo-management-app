import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a task for the signed-in user' })
  create(@Body() dto: CreateTaskDto, @Req() req: any) { return this.tasks.create(dto, req.user); }

  @Get()
  @ApiOperation({ summary: 'List own tasks (admins see all tasks)' })
  findAll(@Req() req: any) { return this.tasks.findAll(req.user); }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: any) { return this.tasks.findOne(id, req.user); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @Req() req: any) {
    return this.tasks.update(id, dto, req.user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) { return this.tasks.remove(id, req.user); }
}
