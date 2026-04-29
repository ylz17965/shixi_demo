import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMedicalRecordDto, UpdateMedicalRecordDto } from './dto/medical-record.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';

@Injectable()
export class MedicalRecordsService {
  constructor(private prisma: PrismaService) {}

  async create(patientId: bigint, doctorId: bigint, dto: CreateMedicalRecordDto) {
    const { patientId: _, appointmentId, ...rest } = dto
    return this.prisma.medicalRecord.create({
      data: { patientId, doctorId, ...rest, ...(appointmentId ? { appointmentId } : {}) },
      include: {
        patient: { include: { user: { select: { name: true } } } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    });
  }

  async findByPatient(patientId: bigint, query: PaginationDto): Promise<PaginatedResult<any>> {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.medicalRecord.findMany({
        where: { patientId },
        skip,
        take: limit,
        include: {
          doctor: { include: { user: { select: { name: true } } } },
          prescriptions: { include: { items: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.medicalRecord.count({ where: { patientId } }),
    ]);

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: bigint) {
    const record = await this.prisma.medicalRecord.findUnique({
      where: { id },
      include: {
        patient: { include: { user: { select: { name: true } } } },
        doctor: { include: { user: { select: { name: true } } } },
        prescriptions: { include: { items: true } },
      },
    });
    if (!record) throw new NotFoundException('Medical record not found');
    return record;
  }

  async update(id: bigint, dto: UpdateMedicalRecordDto) {
    await this.findOne(id);
    return this.prisma.medicalRecord.update({
      where: { id },
      data: dto,
      include: {
        patient: { include: { user: { select: { name: true } } } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    });
  }
}
