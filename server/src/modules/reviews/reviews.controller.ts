import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/review.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Reviews')
@ApiBearerAuth()
@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Post()
  @Roles(Role.patient)
  @ApiOperation({ summary: 'Create review' })
  create(@CurrentUser() user: any, @Body() dto: CreateReviewDto) {
    return this.reviewsService.create(user.id, dto);
  }

  @Get('doctor/:doctorId')
  @ApiOperation({ summary: 'Get reviews by doctor' })
  findByDoctor(@Param('doctorId') doctorId: string, @Query() query: PaginationDto) {
    return this.reviewsService.findByDoctor(BigInt(doctorId), query);
  }

  @Get('doctor/:doctorId/rating')
  @ApiOperation({ summary: 'Get doctor average rating' })
  getDoctorRating(@Param('doctorId') doctorId: string) {
    return this.reviewsService.getDoctorRating(BigInt(doctorId));
  }
}
