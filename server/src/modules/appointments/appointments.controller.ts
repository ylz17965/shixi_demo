import { Controller, Get, Post, Body, Patch, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto, UpdateAppointmentDto } from './dto/appointment.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Appointments')
@ApiBearerAuth()
@Controller('appointments')
export class AppointmentsController {
  constructor(private appointmentsService: AppointmentsService) {}

  @Post()
  @Roles(Role.patient)
  @ApiOperation({ summary: 'Create appointment' })
  create(@CurrentUser() user: any, @Body() dto: CreateAppointmentDto) {
    return this.appointmentsService.create(user.id, dto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my appointments' })
  getMyAppointments(@CurrentUser() user: any, @Query() query: PaginationDto) {
    if (user.role === 'patient') {
      return this.appointmentsService.findAll(query, user.id);
    }
    return this.appointmentsService.findAll(query, undefined, user.id);
  }

  @Get()
  @Roles(Role.admin)
  @ApiOperation({ summary: 'List all appointments' })
  findAll(@Query() query: PaginationDto) {
    return this.appointmentsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get appointment by ID' })
  findOne(@Param('id') id: string) {
    return this.appointmentsService.findOne(BigInt(id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update appointment status' })
  update(@Param('id') id: string, @Body() dto: UpdateAppointmentDto) {
    return this.appointmentsService.update(BigInt(id), dto);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel appointment' })
  cancel(@CurrentUser() user: any, @Param('id') id: string, @Body('reason') reason?: string) {
    return this.appointmentsService.cancel(BigInt(id), user.id, reason);
  }
}
