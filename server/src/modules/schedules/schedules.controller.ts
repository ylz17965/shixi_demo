import { Controller, Get, Post, Body, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { SchedulesService } from './schedules.service';
import { CreateScheduleDto } from './dto/schedule.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Schedules')
@ApiBearerAuth()
@Controller('schedules')
export class SchedulesController {
  constructor(private schedulesService: SchedulesService) {}

  @Post()
  @Roles(Role.doctor)
  @ApiOperation({ summary: 'Create schedule' })
  create(@CurrentUser() user: any, @Body() dto: CreateScheduleDto) {
    const doctorId = user.doctorId || user.id;
    return this.schedulesService.create(doctorId, dto);
  }

  @Get('doctor/:doctorId')
  @ApiOperation({ summary: 'Get schedules by doctor' })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  findByDoctor(
    @Param('doctorId') doctorId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.schedulesService.findByDoctor(BigInt(doctorId), startDate, endDate);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get schedule by ID' })
  findOne(@Param('id') id: string) {
    return this.schedulesService.findOne(BigInt(id));
  }

  @Delete(':id')
  @Roles(Role.doctor, Role.admin)
  @ApiOperation({ summary: 'Delete schedule' })
  remove(@Param('id') id: string) {
    return this.schedulesService.remove(BigInt(id));
  }
}
