import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePrescriptionDto } from './dto/prescription.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';

@Injectable()
export class PrescriptionsService {
  constructor(private prisma: PrismaService) {}

  async create(doctorId: bigint, dto: CreatePrescriptionDto) {
    const data: any = {
      patientId: dto.patientId,
      doctorId,
      diagnosisSummary: dto.diagnosisSummary,
      notes: dto.notes,
    }
    if (dto.medicalRecordId) data.medicalRecordId = dto.medicalRecordId
    if (dto.items) data.items = { create: dto.items }
    return this.prisma.prescription.create({
      data,
      include: { items: true, patient: { include: { user: { select: { name: true } } } }, doctor: { include: { user: { select: { name: true } } } } },
    });
  }

  async findByPatient(patientId: bigint, query: PaginationDto): Promise<PaginatedResult<any>> {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.prescription.findMany({
        where: { patientId },
        skip,
        take: limit,
        include: { items: true, doctor: { include: { user: { select: { name: true } } } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.prescription.count({ where: { patientId } }),
    ]);

    return { items, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: bigint) {
    const prescription = await this.prisma.prescription.findUnique({
      where: { id },
      include: { items: true, patient: { include: { user: { select: { name: true } } } }, doctor: { include: { user: { select: { name: true } } } } },
    });
    if (!prescription) throw new NotFoundException('Prescription not found');
    return prescription;
  }

  async toggleActive(id: bigint) {
    const prescription = await this.findOne(id);
    return this.prisma.prescription.update({
      where: { id },
      data: { isActive: !prescription.isActive },
      include: { items: true },
    });
  }
}
