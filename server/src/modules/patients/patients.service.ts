import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdatePatientDto } from './dto/patient.dto';

@Injectable()
export class PatientsService {
  constructor(private prisma: PrismaService) {}

  async findOne(id: bigint) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true, email: true, phone: true } } },
    });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async findByUserId(userId: bigint) {
    const patient = await this.prisma.patient.findUnique({
      where: { userId },
      include: { user: { select: { id: true, name: true, email: true, phone: true } } },
    });
    if (!patient) throw new NotFoundException('Patient profile not found');
    return patient;
  }

  async update(id: bigint, dto: UpdatePatientDto) {
    await this.findOne(id);
    return this.prisma.patient.update({ where: { id }, data: dto });
  }

  async upsertByUserId(userId: bigint, dto: UpdatePatientDto) {
    return this.prisma.patient.upsert({
      where: { userId },
      create: { id: userId, userId, ...dto } as any,
      update: dto,
    });
  }
}
