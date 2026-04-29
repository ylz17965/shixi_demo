import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';

@Injectable()
export class DepartmentsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateDepartmentDto) {
    return this.prisma.department.create({ data: dto });
  }

  async findAll() {
    return this.prisma.department.findMany({
      where: { isActive: true },
      include: { doctors: { include: { doctor: { include: { user: { select: { name: true } } } } } } },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: bigint) {
    const dept = await this.prisma.department.findUnique({
      where: { id },
      include: { doctors: { include: { doctor: { include: { user: { select: { name: true } } } } } } },
    });
    if (!dept) throw new NotFoundException('Department not found');
    return dept;
  }

  async update(id: bigint, dto: UpdateDepartmentDto) {
    await this.findOne(id);
    return this.prisma.department.update({ where: { id }, data: dto });
  }

  async remove(id: bigint) {
    await this.findOne(id);
    await this.prisma.department.delete({ where: { id } });
  }
}
