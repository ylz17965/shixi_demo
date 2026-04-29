import { Module } from '@nestjs/common';
import { ConsultationsService } from './consultations.service';
import { ConsultationsController } from './consultations.controller';
import { ChatGateway } from './chat.gateway';

@Module({
  controllers: [ConsultationsController],
  providers: [ConsultationsService, ChatGateway],
  exports: [ConsultationsService],
})
export class ConsultationsModule {}
