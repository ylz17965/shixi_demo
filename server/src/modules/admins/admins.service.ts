import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminsService {
  constructor(private prisma: PrismaService) {}

  async findOne(id: bigint) {
    const admin = await this.prisma.admin.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    if (!admin) throw new NotFoundException('Admin not found');
    return admin;
  }

  async findByUserId(userId: bigint) {
    const admin = await this.prisma.admin.findUnique({
      where: { userId },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    if (!admin) throw new NotFoundException('Admin profile not found');
    return admin;
  }
}
