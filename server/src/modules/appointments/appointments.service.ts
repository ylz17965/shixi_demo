import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAppointmentDto, UpdateAppointmentDto } from './dto/appointment.dto';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService) {}

  async create(patientId: bigint, dto: CreateAppointmentDto) {
    const appointment = await this.prisma.appointment.create({
      data: {
        patientId,
        doctorId: dto.doctorId,
        departmentId: dto.departmentId,
        appointmentDate: new Date(dto.appointmentDate),
        startTime: new Date(`1970-01-01T${dto.startTime}`),
        chiefComplaint: dto.chiefComplaint,
      },
      include: {
        patient: { include: { user: { select: { name: true } } } },
        doctor: { include: { user: { select: { name: true } } } },
        department: true,
      },
    });

    return appointment;
  }

  async findAll(query: PaginationDto, patientId?: bigint, doctorId?: bigint): Promise<PaginatedResult<any>> {
    const { page, limit } = query;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (patientId) where.patientId = patientId;
    if (doctorId) where.doctorId = doctorId;

    const [items, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where,
        skip,
        take: limit,
        include: {
          patient: { include: { user: { select: { id: true, name: true } } } },
          doctor: { include: { user: { select: { id: true, name: true } } } },
          department: true,
        },
        orderBy: { appointmentDate: 'desc' },
      }),
      this.prisma.appointment.count({ where }),
    ]);

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: bigint) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: { include: { user: { select: { id: true, name: true } } } },
        doctor: { include: { user: { select: { id: true, name: true } } } },
        department: true,
        consultation: true,
        review: true,
      },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');
    return appointment;
  }

  async update(id: bigint, dto: UpdateAppointmentDto) {
    await this.findOne(id);
    return this.prisma.appointment.update({
      where: { id },
      data: dto,
      include: {
        patient: { include: { user: { select: { name: true } } } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    });
  }

  async cancel(id: bigint, userId: bigint, reason?: string) {
    const appointment = await this.findOne(id);
    if (appointment.patientId !== userId && appointment.doctorId !== userId) {
      throw new ForbiddenException('Not allowed to cancel this appointment');
    }
    return this.prisma.appointment.update({
      where: { id },
      data: { status: 'cancelled', cancellationReason: reason },
    });
  }
}
