import { IsDateString, IsOptional, IsArray, ValidateNested, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateTimeSlotDto {
  @ApiProperty()
  @IsString()
  startTime: string;

  @ApiProperty()
  @IsString()
  endTime: string;
}

export class CreateScheduleDto {
  @ApiProperty({ example: '2026-05-01' })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ type: [CreateTimeSlotDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTimeSlotDto)
  timeSlots?: CreateTimeSlotDto[];
}
