import { IsOptional, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAdminDto {
  @ApiPropertyOptional({ enum: ['super_admin', 'admin', 'operator'] })
  @IsOptional()
  @IsEnum(['super_admin', 'admin', 'operator'])
  role?: string;

  @ApiPropertyOptional()
  @IsOptional()
  permissions?: any;
}
