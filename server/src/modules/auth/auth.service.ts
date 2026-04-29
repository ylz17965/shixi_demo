import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        passwordHash,
        role: dto.role ?? 'patient',
      },
      select: { id: true, name: true, email: true, role: true },
    });

    const profileId = BigInt(user.id);
    if (dto.role === 'doctor') {
      await this.prisma.$executeRaw`INSERT INTO doctors (id, user_id, license_number) VALUES (${profileId}, ${profileId}, ${`TEMP${Date.now()}`})`;
    } else {
      await this.prisma.$executeRaw`INSERT INTO patients (id, user_id) VALUES (${profileId}, ${profileId})`;
    }

    const token = this.generateToken(user);
    return { user, token };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    if (!user.isActive) throw new UnauthorizedException('Account is disabled');

    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token: this.jwtService.sign(payload),
    };
  }

  private generateToken(user: { id: bigint; email: string; role: string }) {
    return this.jwtService.sign({ sub: user.id, email: user.email, role: user.role });
  }
}
