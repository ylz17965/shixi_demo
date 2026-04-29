import { IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ConsultationType } from '@prisma/client';

export class CreateConsultationDto {
  @ApiPropertyOptional({ enum: ConsultationType, default: 'chat' })
  @IsOptional()
  @IsEnum(ConsultationType)
  type?: ConsultationType;
}

export class SendMessageDto {
  @ApiPropertyOptional({ enum: ['text', 'image', 'file'] })
  @IsOptional()
  @IsEnum(['text', 'image', 'file'])
  type?: 'text' | 'image' | 'file';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fileUrl?: string;
}
