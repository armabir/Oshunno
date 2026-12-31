import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser, type AuthUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { mapOrganization } from '../common/mappers';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrganizationDto, UpdateOrganizationDto } from './dto/organization.dto';

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  async findAll() {
    const orgs = await this.prisma.organization.findMany({
      include: { managers: { select: { id: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return orgs.map(mapOrganization);
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id },
      include: { managers: { select: { id: true } } },
    });
    if (!org) throw new NotFoundException('Organization not found.');
    return mapOrganization(org);
  }

  @Post()
  async create(@CurrentUser() current: AuthUser, @Body() dto: CreateOrganizationDto) {
    if (current.role === 'admin') {
      throw new ForbiddenException('Switch to a regular user account to create organizations.');
    }

    const owner = await this.prisma.user.findUnique({ where: { id: current.id } });
    if (!owner) throw new NotFoundException('User not found.');
    if (owner.suspended) {
      throw new ForbiddenException('Suspended accounts cannot create organizations.');
    }

    const org = await this.prisma.organization.create({
      data: {
        name: dto.name.trim(),
        type: dto.type,
        logoUrl: dto.logoUrl?.trim() || null,
        logoColor: dto.logoColor || '#15803D',
        description: dto.description.trim(),
        website: dto.website?.trim() || null,
        socialLink: dto.socialLink?.trim() || null,
        universityAffiliation: dto.universityAffiliation?.trim() || null,
        location: dto.location?.trim() || owner.location,
        contactEmail: dto.contactEmail?.trim() || owner.email,
        ownerId: current.id,
      },
      include: { managers: { select: { id: true } } },
    });

    await this.prisma.activity.create({
      data: {
        actorName: current.name,
        action: 'created organization',
        target: org.name,
        category: 'organization',
      },
    });

    return mapOrganization(org);
  }

  @Patch(':id')
  async update(
    @CurrentUser() current: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateOrganizationDto
  ) {
    const existing = await this.prisma.organization.findUnique({
      where: { id },
      include: { managers: { select: { id: true } } },
    });
    if (!existing) throw new NotFoundException('Organization not found.');

    const isAuthorized =
      existing.ownerId === current.id ||
      existing.managers.some((m) => m.id === current.id);
    if (!isAuthorized) {
      throw new ForbiddenException('Only owners or managers can edit this organization.');
    }

    const updated = await this.prisma.organization.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.logoUrl !== undefined ? { logoUrl: dto.logoUrl.trim() || null } : {}),
        ...(dto.logoColor !== undefined ? { logoColor: dto.logoColor } : {}),
        ...(dto.description !== undefined ? { description: dto.description.trim() } : {}),
        ...(dto.website !== undefined ? { website: dto.website.trim() || null } : {}),
        ...(dto.socialLink !== undefined ? { socialLink: dto.socialLink.trim() || null } : {}),
        ...(dto.universityAffiliation !== undefined
          ? { universityAffiliation: dto.universityAffiliation.trim() || null }
          : {}),
        ...(dto.location !== undefined ? { location: dto.location.trim() } : {}),
        ...(dto.contactEmail !== undefined ? { contactEmail: dto.contactEmail.trim() } : {}),
      },
      include: { managers: { select: { id: true } } },
    });

    return mapOrganization(updated);
  }
}

