import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { mapUser } from '../common/mappers';
import { PrismaService } from '../prisma/prisma.service';
import type { LoginDto, RegisterDto } from './dto/auth.dto';

const AVATAR_COLORS = ['#3F6212', '#0F766E', '#059669', '#15803D', '#9A3412', '#BE185D', '#1E293B'];

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  private signToken(user: { id: string; email: string; role: 'user' | 'admin' }) {
    return this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  }

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const user = await this.prisma.user.create({
      data: {
        role: 'user',
        name: dto.name.trim(),
        email,
        passwordHash,
        avatarColor: color,
        location: dto.location?.trim() || 'Dhaka, Bangladesh',
        joinedDate: new Date().toISOString().slice(0, 10),
        university: dto.university?.trim() || null,
        department: dto.department?.trim() || null,
        bio: '',
        skills: [],
        availability: 'Available',
        portfolio: [],
        experience: [],
        socialLinks: [],
      },
    });

    const accessToken = await this.signToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: mapUser(user),
    };
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const accessToken = await this.signToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: mapUser(user),
    };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Account not found.');
    return mapUser(user);
  }
}

