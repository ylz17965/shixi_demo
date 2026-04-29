import { Controller, Get, Patch, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { UpdatePatientDto } from './dto/patient.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Patients')
@ApiBearerAuth()
@Controller('patients')
export class PatientsController {
  constructor(private patientsService: PatientsService) {}

  @Get('me')
  @Roles(Role.patient)
  @ApiOperation({ summary: 'Get current patient profile' })
  getMyProfile(@CurrentUser() user: any) {
    return this.patientsService.findByUserId(user.id);
  }

  @Patch('me')
  @Roles(Role.patient)
  @ApiOperation({ summary: 'Update current patient profile' })
  updateMyProfile(@CurrentUser() user: any, @Body() dto: UpdatePatientDto) {
    return this.patientsService.upsertByUserId(user.id, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get patient by ID' })
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(BigInt(id));
  }
}
