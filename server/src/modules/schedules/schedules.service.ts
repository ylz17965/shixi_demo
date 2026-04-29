import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateScheduleDto } from './dto/schedule.dto';

@Injectable()
export class SchedulesService {
  constructor(private prisma: PrismaService) {}

  async create(doctorId: bigint, dto: CreateScheduleDto) {
    const existing = await this.prisma.schedule.findUnique({
      where: { doctorId_date: { doctorId, date: new Date(dto.date) } },
    });
    if (existing) throw new ConflictException('Schedule already exists for this date');

    const schedule = await this.prisma.schedule.create({
      data: {
        doctorId,
        date: new Date(dto.date),
        timeSlots: dto.timeSlots
          ? { create: dto.timeSlots.map((slot) => ({ startTime: new Date(`1970-01-01T${slot.startTime}`), endTime: new Date(`1970-01-01T${slot.endTime}`) })) }
          : undefined,
      },
      include: { timeSlots: true },
    });

    return schedule;
  }

  async findByDoctor(doctorId: bigint, startDate?: string, endDate?: string) {
    return this.prisma.schedule.findMany({
      where: {
        doctorId,
        ...(startDate && endDate ? { date: { gte: new Date(startDate), lte: new Date(endDate) } } : {}),
      },
      include: { timeSlots: { orderBy: { startTime: 'asc' } } },
      orderBy: { date: 'asc' },
    });
  }

  async findOne(id: bigint) {
    const schedule = await this.prisma.schedule.findUnique({
      where: { id },
      include: { timeSlots: { orderBy: { startTime: 'asc' } } },
    });
    if (!schedule) throw new NotFoundException('Schedule not found');
    return schedule;
  }

  async toggleAvailability(id: bigint) {
    const schedule = await this.findOne(id);
    return this.prisma.schedule.update({
      where: { id },
      data: { isAvailable: !schedule.isAvailable },
      include: { timeSlots: true },
    });
  }

  async remove(id: bigint) {
    await this.findOne(id);
    await this.prisma.schedule.delete({ where: { id } });
  }
}
