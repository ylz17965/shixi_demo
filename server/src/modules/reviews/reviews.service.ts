import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto } from './dto/review.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(patientId: bigint, dto: CreateReviewDto) {
    const existing = await this.prisma.review.findUnique({ where: { appointmentId: dto.appointmentId } });
    if (existing) throw new ConflictException('Review already exists for this appointment');

    return this.prisma.review.create({
      data: { ...dto, patientId },
      include: {
        patient: { include: { user: { select: { name: true } } } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    });
  }

  async findByDoctor(doctorId: bigint, query: PaginationDto): Promise<PaginatedResult<any>> {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { doctorId },
        skip,
        take: limit,
        include: { patient: { include: { user: { select: { name: true } } } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.review.count({ where: { doctorId } }),
    ]);

    return { items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async getDoctorRating(doctorId: bigint) {
    const result = await this.prisma.review.aggregate({
      where: { doctorId },
      _avg: { rating: true },
      _count: true,
    });
    return { average: result._avg.rating || 0, total: result._count };
  }
}
