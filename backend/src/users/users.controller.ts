import { Body, Controller, Get, NotFoundException, Param, Patch } from '@nestjs/common';
import { CurrentUser, type AuthUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { mapUser } from '../common/mappers';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  async findAll() {
    const users = await this.prisma.user.findMany({
      orderBy: { name: 'asc' },
    });
    return users.map(mapUser);
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found.');
    return mapUser(user);
  }

  @Patch('me')
  async updateMe(@CurrentUser() current: AuthUser, @Body() dto: UpdateProfileDto) {
    const updated = await this.prisma.user.update({
      where: { id: current.id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.email !== undefined ? { email: dto.email.trim().toLowerCase() } : {}),
        ...(dto.avatarUrl !== undefined ? { avatarUrl: dto.avatarUrl.trim() || null } : {}),
        ...(dto.location !== undefined ? { location: dto.location.trim() } : {}),
        ...(dto.university !== undefined ? { university: dto.university.trim() || null } : {}),
        ...(dto.department !== undefined ? { department: dto.department.trim() || null } : {}),
        ...(dto.yearOfStudy !== undefined ? { yearOfStudy: dto.yearOfStudy.trim() || null } : {}),
        ...(dto.bio !== undefined ? { bio: dto.bio.trim() } : {}),
        ...(dto.skills !== undefined ? { skills: dto.skills } : {}),
        ...(dto.availability !== undefined ? { availability: dto.availability } : {}),
        ...(dto.portfolio !== undefined ? { portfolio: dto.portfolio as any } : {}),
        ...(dto.experience !== undefined ? { experience: dto.experience as any } : {}),
        ...(dto.socialLinks !== undefined ? { socialLinks: dto.socialLinks as any } : {}),
      },
    });

    await this.prisma.activity.create({
      data: {
        actorName: updated.name,
        action: 'updated profile',
        target: updated.university || updated.name,
        category: 'profile',
      },
    });

    return mapUser(updated);
  }
}

