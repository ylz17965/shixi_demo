import { Controller, Get, Post, Body, Patch, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MedicalRecordsService } from './medical-records.service';
import { CreateMedicalRecordDto, UpdateMedicalRecordDto } from './dto/medical-record.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Medical Records')
@ApiBearerAuth()
@Controller('medical-records')
export class MedicalRecordsController {
  constructor(private medicalRecordsService: MedicalRecordsService) {}

  @Post()
  @Roles(Role.doctor)
  @ApiOperation({ summary: 'Create medical record' })
  create(@CurrentUser() user: any, @Body() dto: CreateMedicalRecordDto) {
    return this.medicalRecordsService.create(BigInt(dto.patientId), user.id, dto);
  }

  @Get('patient/:patientId')
  @ApiOperation({ summary: 'Get medical records by patient' })
  findByPatient(@Param('patientId') patientId: string, @Query() query: PaginationDto) {
    return this.medicalRecordsService.findByPatient(BigInt(patientId), query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get medical record by ID' })
  findOne(@Param('id') id: string) {
    return this.medicalRecordsService.findOne(BigInt(id));
  }

  @Patch(':id')
  @Roles(Role.doctor)
  @ApiOperation({ summary: 'Update medical record' })
  update(@Param('id') id: string, @Body() dto: UpdateMedicalRecordDto) {
    return this.medicalRecordsService.update(BigInt(id), dto);
  }
}
