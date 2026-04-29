import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PrescriptionsService } from './prescriptions.service';
import { CreatePrescriptionDto } from './dto/prescription.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Prescriptions')
@ApiBearerAuth()
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private prescriptionsService: PrescriptionsService) {}

  @Post()
  @Roles(Role.doctor)
  @ApiOperation({ summary: 'Create prescription' })
  create(@CurrentUser() user: any, @Body() dto: CreatePrescriptionDto) {
    return this.prescriptionsService.create(user.id, dto);
  }

  @Get('patient/:patientId')
  @ApiOperation({ summary: 'Get prescriptions by patient' })
  findByPatient(@Param('patientId') patientId: string, @Query() query: PaginationDto) {
    return this.prescriptionsService.findByPatient(BigInt(patientId), query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get prescription by ID' })
  findOne(@Param('id') id: string) {
    return this.prescriptionsService.findOne(BigInt(id));
  }

  @Post(':id/toggle')
  @Roles(Role.doctor)
  @ApiOperation({ summary: 'Toggle prescription active status' })
  toggleActive(@Param('id') id: string) {
    return this.prescriptionsService.toggleActive(BigInt(id));
  }
}
