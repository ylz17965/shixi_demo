import { Controller, Get, Patch, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { FindDoctorsDto, UpdateDoctorDto, AssignDepartmentsDto } from './dto/doctor.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Doctors')
@ApiBearerAuth()
@Controller('doctors')
export class DoctorsController {
  constructor(private doctorsService: DoctorsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'List all doctors' })
  findAll(@Query() query: FindDoctorsDto) {
    return this.doctorsService.findAll(query);
  }

  @Get('me')
  @Roles(Role.doctor)
  @ApiOperation({ summary: 'Get current doctor profile' })
  getMyProfile(@CurrentUser() user: any) {
    return this.doctorsService.findByUserId(user.id);
  }

  @Patch('me')
  @Roles(Role.doctor)
  @ApiOperation({ summary: 'Update current doctor profile' })
  updateMyProfile(@CurrentUser() user: any, @Body() dto: UpdateDoctorDto) {
    return this.doctorsService.updateByUserId(user.id, dto);
  }

  @Post('me/departments')
  @Roles(Role.doctor)
  @ApiOperation({ summary: 'Assign departments to current doctor' })
  assignMyDepartments(@CurrentUser() user: any, @Body() dto: AssignDepartmentsDto) {
    return this.doctorsService.assignDepartments(BigInt(user.doctorId || user.id), dto.departmentIds || []);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get doctor by ID' })
  findOne(@Param('id') id: string) {
    return this.doctorsService.findOne(BigInt(id));
  }
}
