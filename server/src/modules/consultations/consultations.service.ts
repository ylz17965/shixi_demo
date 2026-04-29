import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SendMessageDto } from './dto/consultation.dto';

@Injectable()
export class ConsultationsService {
  constructor(private prisma: PrismaService) {}

  async startConsultation(appointmentId: bigint, type: string = 'chat') {
    const appointment = await this.prisma.appointment.findUnique({ where: { id: appointmentId } });
    if (!appointment) throw new NotFoundException('Appointment not found');

    const existing = await this.prisma.consultation.findUnique({ where: { appointmentId } });
    if (existing) return existing;

    return this.prisma.consultation.create({
      data: {
        appointmentId,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        type: type as any,
        status: 'waiting',
      },
      include: {
        appointment: true,
        patient: { include: { user: { select: { name: true } } } },
        doctor: { include: { user: { select: { name: true } } } },
      },
    });
  }

  async findOne(id: bigint) {
    const consultation = await this.prisma.consultation.findUnique({
      where: { id },
      include: {
        appointment: true,
        patient: { include: { user: { select: { id: true, name: true } } } },
        doctor: { include: { user: { select: { id: true, name: true } } } },
      },
    });
    if (!consultation) throw new NotFoundException('Consultation not found');
    return consultation;
  }

  async findByAppointment(appointmentId: bigint) {
    const consultation = await this.prisma.consultation.findUnique({
      where: { appointmentId },
      include: {
        patient: { include: { user: { select: { id: true, name: true } } } },
        doctor: { include: { user: { select: { id: true, name: true } } } },
      },
    });
    if (!consultation) throw new NotFoundException('Consultation not found');
    return consultation;
  }

  async getMessages(consultationId: bigint, page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.chatMessage.findMany({
        where: { consultationId },
        skip,
        take: limit,
        include: { sender: { select: { id: true, name: true, role: true } } },
        orderBy: { sentAt: 'asc' },
      }),
      this.prisma.chatMessage.count({ where: { consultationId } }),
    ]);

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async sendMessage(consultationId: bigint, senderId: bigint, dto: SendMessageDto) {
    return this.prisma.chatMessage.create({
      data: {
        consultationId,
        senderId,
        type: dto.type || 'text',
        content: dto.content,
        fileUrl: dto.fileUrl,
      },
      include: { sender: { select: { id: true, name: true, role: true } } },
    });
  }

  async updateStatus(id: bigint, status: string) {
    const consultation = await this.findOne(id);
    const data: any = { status };
    if (status === 'in_progress') data.startedAt = new Date();
    if (status === 'completed') {
      data.endedAt = new Date();
      await this.prisma.appointment.update({
        where: { id: consultation.appointmentId },
        data: { status: 'completed' },
      });
    }
    return this.prisma.consultation.update({ where: { id }, data });
  }
}
