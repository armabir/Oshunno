import {
  BadRequestException,
  Body,
  Controller,
  NotFoundException,
  Patch,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { mapOrganization, mapProject, mapUser } from '../common/mappers';
import { PrismaService } from '../prisma/prisma.service';
import { SuspendEntityDto } from '../projects/dto/project.dto';

@Controller('admin')
@Roles('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Patch('suspend')
  async suspendOrRestore(@Body() dto: SuspendEntityDto) {
    const now = new Date();
    const reason = dto.suspend ? dto.reason?.trim() || 'Policy violation' : null;
    const suspendedAt = dto.suspend ? now : null;

    if (dto.suspend && !reason) {
      throw new BadRequestException('Reason is required for suspension.');
    }

    if (dto.entityType === 'user') {
      const existing = await this.prisma.user.findUnique({ where: { id: dto.entityId } });
      if (!existing) throw new NotFoundException('User not found.');

      const updated = await this.prisma.user.update({
        where: { id: dto.entityId },
        data: { suspended: dto.suspend, suspensionReason: reason, suspendedAt },
      });

      await this.prisma.notification.create({
        data: {
          recipientRole: 'user',
          recipientId: existing.id,
          title: dto.suspend ? 'Account suspended' : 'Account restored',
          description: dto.suspend
            ? `${existing.name} was suspended. Reason: ${reason}`
            : `${existing.name} has been restored by Oshunno Admin.`,
        },
      });

      await this.prisma.activity.create({
        data: {
          actorName: 'Oshunno Admin',
          action: dto.suspend ? 'suspended user' : 'restored user',
          target: existing.name,
          category: 'moderation',
        },
      });

      return { entityType: 'user', entity: mapUser(updated) };
    }

    if (dto.entityType === 'organization') {
      const existing = await this.prisma.organization.findUnique({
        where: { id: dto.entityId },
        include: { managers: { select: { id: true } } },
      });
      if (!existing) throw new NotFoundException('Organization not found.');

      const updated = await this.prisma.organization.update({
        where: { id: dto.entityId },
        data: { suspended: dto.suspend, suspensionReason: reason, suspendedAt },
        include: { managers: { select: { id: true } } },
      });

      const recipientIds = Array.from(
        new Set([existing.ownerId, ...existing.managers.map((m) => m.id)])
      );
      await this.prisma.notification.createMany({
        data: recipientIds.map((uid) => ({
          recipientRole: 'user',
          recipientId: uid,
          title: dto.suspend ? 'Organization suspended' : 'Organization restored',
          description: dto.suspend
            ? `${existing.name} was suspended. Reason: ${reason}`
            : `${existing.name} has been restored by Oshunno Admin.`,
        })),
      });

      await this.prisma.activity.create({
        data: {
          actorName: 'Oshunno Admin',
          action: dto.suspend ? 'suspended organization' : 'restored organization',
          target: existing.name,
          category: 'moderation',
        },
      });

      return { entityType: 'organization', entity: mapOrganization(updated) };
    }

    const existing = await this.prisma.project.findUnique({
      where: { id: dto.entityId },
      include: {
        organization: { include: { managers: { select: { id: true } } } },
      },
    });
    if (!existing) throw new NotFoundException('Project not found.');

    const updated = await this.prisma.project.update({
      where: { id: dto.entityId },
      data: { suspended: dto.suspend, suspensionReason: reason, suspendedAt },
      include: { submission: true },
    });

    const recipientIds = Array.from(
      new Set([
        existing.organization.ownerId,
        ...existing.organization.managers.map((m) => m.id),
        existing.createdByUserId,
      ])
    );
    await this.prisma.notification.createMany({
      data: recipientIds.map((uid) => ({
        recipientRole: 'user',
        recipientId: uid,
        title: dto.suspend ? 'Project suspended' : 'Project restored',
        description: dto.suspend
          ? `${existing.title} was suspended. Reason: ${reason}`
          : `${existing.title} has been restored by Oshunno Admin.`,
      })),
    });

    await this.prisma.activity.create({
      data: {
        actorName: 'Oshunno Admin',
        action: dto.suspend ? 'suspended project' : 'restored project',
        target: existing.title,
        category: 'moderation',
      },
    });

    return { entityType: 'project', entity: mapProject(updated) };
  }
}

