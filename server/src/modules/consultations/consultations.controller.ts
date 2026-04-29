import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ConsultationsService } from './consultations.service';
import { CreateConsultationDto, SendMessageDto } from './dto/consultation.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Consultations')
@ApiBearerAuth()
@Controller('consultations')
export class ConsultationsController {
  constructor(private consultationsService: ConsultationsService) {}

  @Post('start/:appointmentId')
  @ApiOperation({ summary: 'Start consultation from appointment' })
  start(@Param('appointmentId') appointmentId: string, @Body() dto: CreateConsultationDto) {
    return this.consultationsService.startConsultation(BigInt(appointmentId), dto.type);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get consultation by ID' })
  findOne(@Param('id') id: string) {
    return this.consultationsService.findOne(BigInt(id));
  }

  @Get('appointment/:appointmentId')
  @ApiOperation({ summary: 'Get consultation by appointment' })
  async findByAppointment(@Param('appointmentId') appointmentId: string) {
    try {
      return await this.consultationsService.findByAppointment(BigInt(appointmentId));
    } catch {
      return null;
    }
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get chat messages' })
  getMessages(@Param('id') id: string, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.consultationsService.getMessages(BigInt(id), page || 1, limit || 50);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Send chat message' })
  sendMessage(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: SendMessageDto) {
    return this.consultationsService.sendMessage(BigInt(id), user.id, dto);
  }

  @Post(':id/status')
  @ApiOperation({ summary: 'Update consultation status' })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.consultationsService.updateStatus(BigInt(id), status);
  }
}
