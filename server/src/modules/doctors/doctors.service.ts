import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { FindDoctorsDto, UpdateDoctorDto } from './dto/doctor.dto';
import { PaginatedResult } from '../../common/dto/pagination.dto';

@Injectable()
export class DoctorsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: FindDoctorsDto): Promise<PaginatedResult<any>> {
    const { page, limit, departmentId } = query;
    const skip = (page - 1) * limit;
    const where = departmentId ? { departments: { some: { departmentId: BigInt(departmentId) } } } : {};

    const [items, total] = await Promise.all([
      this.prisma.doctor.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
          departments: { include: { department: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.doctor.count({ where }),
    ]);

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: bigint) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
        departments: { include: { department: true } },
      },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return doctor;
  }

  async findByUserId(userId: bigint) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { userId },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } },
        departments: { include: { department: true } },
      },
    });
    if (!doctor) throw new NotFoundException('Doctor profile not found');
    return doctor;
  }

  async update(id: bigint, dto: UpdateDoctorDto) {
    await this.findOne(id);
    return this.prisma.doctor.update({ where: { id }, data: dto });
  }

  async updateByUserId(userId: bigint, dto: UpdateDoctorDto) {
    const doctor = await this.prisma.doctor.findUnique({ where: { userId } });
    if (!doctor) throw new NotFoundException('Doctor profile not found');
    return this.prisma.doctor.update({ where: { id: doctor.id }, data: dto });
  }

  async assignDepartments(doctorId: bigint, departmentIds: number[]) {
    await this.findOne(doctorId);
    await this.prisma.doctorDepartment.deleteMany({ where: { doctorId } });
    if (departmentIds.length > 0) {
      await this.prisma.doctorDepartment.createMany({
        data: departmentIds.map((departmentId) => ({ doctorId, departmentId: BigInt(departmentId) })),
      });
    }
    return this.findOne(doctorId);
  }
}
