import { Controller, Get } from '@nestjs/common';
import { CurrentUser, type AuthUser } from './auth/decorators/current-user.decorator';
import { Public } from './auth/decorators/public.decorator';
import {
  mapActivity,
  mapApplication,
  mapNotification,
  mapOrganization,
  mapProject,
  mapUser,
} from './common/mappers';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class BootstrapController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get('health')
  health() {
    return { status: 'ok', service: 'oshunno-api' };
  }

  @Public()
  @Get('bootstrap')
  async bootstrap(@CurrentUser() current?: AuthUser) {
    const [users, organizations, projects, applications, notifications, activities] =
      await Promise.all([
        this.prisma.user.findMany({ orderBy: { createdAt: 'asc' } }),
        this.prisma.organization.findMany({
          include: { managers: { select: { id: true } } },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.project.findMany({
          include: { submission: true },
          orderBy: { createdAt: 'desc' },
        }),
        current
          ? this.prisma.application.findMany({ orderBy: { appliedAt: 'desc' } })
          : Promise.resolve([]),
        current
          ? this.prisma.notification.findMany({
              where:
                current.role === 'admin'
                  ? {
                      OR: [
                        { recipientRole: 'admin' },
                        { recipientRole: 'all' },
                        { recipientId: current.id },
                      ],
                    }
                  : {
                      OR: [{ recipientId: current.id }, { recipientRole: 'all' }],
                    },
              orderBy: { createdAt: 'desc' },
            })
          : Promise.resolve([]),
        this.prisma.activity.findMany({
          orderBy: { timestamp: 'desc' },
          take: 25,
        }),
      ]);

    // Filter applications for regular users to only ones they submitted or manage
    const visibleApplications = !current
      ? []
      : current.role === 'admin'
        ? applications
        : applications.filter((a) => {
            if (a.applicantId === current.id) return true;
            const proj = projects.find((p) => p.id === a.projectId);
            if (!proj) return false;
            const org = organizations.find((o) => o.id === proj.organizationId);
            if (!org) return false;
            return (
              org.ownerId === current.id || org.managers.some((m) => m.id === current.id)
            );
          });

    return {
      currentUser: current ? mapUser(users.find((u) => u.id === current.id) ?? null) : null,
      users: users.map(mapUser),
      organizations: organizations.map(mapOrganization),
      projects: projects.map(mapProject),
      applications: visibleApplications.map(mapApplication),
      notifications: notifications.map(mapNotification),
      activities: activities.map(mapActivity),
    };
  }
}

