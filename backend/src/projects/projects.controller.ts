import {
  BadRequestException,
  Body,
  ConflictException,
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
import { buildCompensationDisplay } from '../common/format';
import { mapApplication, mapProject } from '../common/mappers';
import { PrismaService } from '../prisma/prisma.service';
import {
  ApplyProjectDto,
  CompleteProjectDto,
  CreateProjectDto,
  RequestReworkDto,
  SubmitWorkDto,
  UpdateApplicationStatusDto,
} from './dto/project.dto';

@Controller()
export class ProjectsController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get('projects')
  async findAll() {
    const projects = await this.prisma.project.findMany({
      include: { submission: true },
      orderBy: { createdAt: 'desc' },
    });
    return projects.map(mapProject);
  }

  @Public()
  @Get('projects/:id')
  async findOne(@Param('id') id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: { submission: true },
    });
    if (!project) throw new NotFoundException('Project not found.');
    return mapProject(project);
  }

  @Post('projects')
  async create(@CurrentUser() current: AuthUser, @Body() dto: CreateProjectDto) {
    const org = await this.prisma.organization.findUnique({
      where: { id: dto.organizationId },
      include: { managers: { select: { id: true } } },
    });
    if (!org) throw new NotFoundException('Organization not found.');
    if (org.suspended) throw new ForbiddenException('This organization is suspended.');

    const canManage =
      org.ownerId === current.id || org.managers.some((m) => m.id === current.id);
    if (!canManage) {
      throw new ForbiddenException('You cannot publish under this organization.');
    }

    if (dto.compensationType === 'Monetary' && (!dto.compensationAmount || dto.compensationAmount <= 0)) {
      throw new BadRequestException('Enter a valid BDT budget amount.');
    }
    if (dto.compensationType === 'Barter' && !dto.compensationExchange?.trim()) {
      throw new BadRequestException('Describe the product or service exchange.');
    }
    if (
      dto.compensationType === 'Hybrid' &&
      (!dto.compensationAmount || dto.compensationAmount <= 0 || !dto.compensationExchange?.trim())
    ) {
      throw new BadRequestException('Provide both cash amount and exchange perk.');
    }

    const project = await this.prisma.project.create({
      data: {
        title: dto.title.trim(),
        organizationId: org.id,
        createdByUserId: current.id,
        summary: dto.summary?.trim() || dto.description.trim().slice(0, 120),
        description: dto.description.trim(),
        category: dto.category,
        requiredSkills: dto.requiredSkills.map((s) => s.trim()).filter(Boolean),
        deliverables:
          dto.deliverables && dto.deliverables.length > 0
            ? dto.deliverables
            : ['Final agreed deliverables'],
        deadline: dto.deadline,
        workload: dto.workload?.trim() || 'Flexible schedule',
        compensationType: dto.compensationType,
        compensationAmount:
          dto.compensationType === 'Monetary' || dto.compensationType === 'Hybrid'
            ? dto.compensationAmount
            : null,
        compensationExchange:
          dto.compensationType === 'Barter' || dto.compensationType === 'Hybrid'
            ? dto.compensationExchange?.trim()
            : null,
        compensationDisplay: buildCompensationDisplay(
          dto.compensationType,
          dto.compensationAmount,
          dto.compensationExchange
        ),
        status: 'Open',
      },
      include: { submission: true },
    });

    await this.prisma.activity.create({
      data: {
        actorName: org.name,
        action: 'published',
        target: project.title,
        category: 'project',
      },
    });

    await this.prisma.notification.create({
      data: {
        recipientRole: 'admin',
        title: 'New project published',
        description: `${project.title} under ${org.name}.`,
        link: '/explore',
      },
    });

    return mapProject(project);
  }

  @Post('projects/:id/apply')
  async apply(
    @CurrentUser() current: AuthUser,
    @Param('id') id: string,
    @Body() dto: ApplyProjectDto
  ) {
    if (current.role === 'admin') {
      throw new ForbiddenException('Admin accounts cannot apply to projects.');
    }

    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        organization: { include: { managers: { select: { id: true } } } },
      },
    });
    if (!project) throw new NotFoundException('Project not found.');
    if (project.suspended) throw new ForbiddenException('This project is suspended.');
    if (project.status === 'Completed') {
      throw new BadRequestException('This project is already completed.');
    }

    const isOrgMember =
      project.organization.ownerId === current.id ||
      project.organization.managers.some((m) => m.id === current.id);
    if (isOrgMember) {
      throw new ForbiddenException('You cannot apply to your own organization’s project.');
    }

    const existing = await this.prisma.application.findUnique({
      where: { projectId_applicantId: { projectId: id, applicantId: current.id } },
    });
    if (existing) {
      throw new ConflictException('You already applied to this project.');
    }

    const application = await this.prisma.application.create({
      data: {
        projectId: id,
        applicantId: current.id,
        message: dto.message.trim(),
        proposedTimeline: dto.proposedTimeline.trim(),
        portfolioNote: dto.portfolioNote?.trim() || null,
        status: 'Pending',
      },
    });

    const recipientIds = Array.from(
      new Set([
        project.organization.ownerId,
        ...project.organization.managers.map((m) => m.id),
      ])
    );

    await this.prisma.notification.createMany({
      data: recipientIds.map((uid) => ({
        recipientRole: 'user',
        recipientId: uid,
        title: 'New applicant received',
        description: `${current.name} applied to ${project.title}.`,
        link: '/applications',
      })),
    });

    await this.prisma.activity.create({
      data: {
        actorName: current.name,
        action: 'applied to',
        target: project.title,
        category: 'application',
      },
    });

    return mapApplication(application);
  }

  @Patch('applications/:id/status')
  async updateApplicationStatus(
    @CurrentUser() current: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateApplicationStatusDto
  ) {
    const app = await this.prisma.application.findUnique({
      where: { id },
      include: {
        project: {
          include: {
            organization: { include: { managers: { select: { id: true } } } },
          },
        },
      },
    });
    if (!app) throw new NotFoundException('Application not found.');

    const canManage =
      app.project.organization.ownerId === current.id ||
      app.project.organization.managers.some((m) => m.id === current.id);
    if (!canManage) {
      throw new ForbiddenException('Only organization owners or managers can update applications.');
    }

    const acceptedSet = new Set(app.project.acceptedApplicantIds);
    if (dto.status === 'Accepted') acceptedSet.add(app.applicantId);
    else acceptedSet.delete(app.applicantId);
    const nextAccepted = Array.from(acceptedSet);

    const nextStatus =
      app.project.status === 'Completed'
        ? 'Completed'
        : nextAccepted.length > 0
          ? 'InProgress'
          : 'Open';

    const [updatedApp, updatedProject] = await this.prisma.$transaction([
      this.prisma.application.update({
        where: { id },
        data: { status: dto.status },
      }),
      this.prisma.project.update({
        where: { id: app.projectId },
        data: { acceptedApplicantIds: nextAccepted, status: nextStatus },
        include: { submission: true },
      }),
    ]);

    await this.prisma.notification.create({
      data: {
        recipientRole: 'user',
        recipientId: app.applicantId,
        title: `Application ${dto.status.toLowerCase()}`,
        description: `${app.project.title} · ${app.project.organization.name}`,
        link: '/applications',
      },
    });

    await this.prisma.activity.create({
      data: {
        actorName: app.project.organization.name,
        action:
          dto.status === 'Accepted'
            ? 'accepted an applicant for'
            : 'updated an application on',
        target: app.project.title,
        category: 'application',
      },
    });

    return {
      application: mapApplication(updatedApp),
      project: mapProject(updatedProject),
    };
  }

  @Post('projects/:id/submit')
  async submitWork(
    @CurrentUser() current: AuthUser,
    @Param('id') id: string,
    @Body() dto: SubmitWorkDto
  ) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        organization: { include: { managers: { select: { id: true } } } },
      },
    });
    if (!project) throw new NotFoundException('Project not found.');
    if (!project.acceptedApplicantIds.includes(current.id)) {
      throw new ForbiddenException('Only accepted collaborators can submit work.');
    }

    const attachments = dto.attachments ?? [];
    const note = dto.note?.trim() ?? '';
    if (attachments.length === 0 && note.length < 5) {
      throw new BadRequestException('Add an attachment or delivery note.');
    }

    await this.prisma.workSubmission.upsert({
      where: { projectId: id },
      create: {
        projectId: id,
        submittedByUserId: current.id,
        note,
        attachments: attachments as any,
        status: 'Submitted',
      },
      update: {
        submittedByUserId: current.id,
        note,
        attachments: attachments as any,
        status: 'Submitted',
        reworkReason: null,
        submittedAt: new Date(),
      },
    });

    const recipientIds = Array.from(
      new Set([
        project.organization.ownerId,
        ...project.organization.managers.map((m) => m.id),
      ])
    );

    await this.prisma.notification.createMany({
      data: recipientIds.map((uid) => ({
        recipientRole: 'user',
        recipientId: uid,
        title: 'Work submitted',
        description: `${current.name} submitted deliverables for ${project.title}.`,
        link: '/my-projects',
      })),
    });

    await this.prisma.activity.create({
      data: {
        actorName: current.name,
        action: 'submitted work for',
        target: project.title,
        category: 'project',
      },
    });

    const refreshed = await this.prisma.project.findUnique({
      where: { id },
      include: { submission: true },
    });
    return mapProject(refreshed);
  }

  @Post('projects/:id/rework')
  async requestRework(
    @CurrentUser() current: AuthUser,
    @Param('id') id: string,
    @Body() dto: RequestReworkDto
  ) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        submission: true,
        organization: { include: { managers: { select: { id: true } } } },
      },
    });
    if (!project || !project.submission) {
      throw new NotFoundException('No work submission found.');
    }

    const canManage =
      project.organization.ownerId === current.id ||
      project.organization.managers.some((m) => m.id === current.id);
    if (!canManage) throw new ForbiddenException('Not authorized.');

    await this.prisma.workSubmission.update({
      where: { projectId: id },
      data: {
        status: 'ReworkRequested',
        reworkReason: dto.reason.trim(),
        reviewedAt: new Date(),
      },
    });

    await this.prisma.notification.create({
      data: {
        recipientRole: 'user',
        recipientId: project.submission.submittedByUserId,
        title: 'Rework requested',
        description: `${project.organization.name} requested revisions on ${project.title}: ${dto.reason.trim()}`,
        link: '/my-projects',
      },
    });

    const refreshed = await this.prisma.project.findUnique({
      where: { id },
      include: { submission: true },
    });
    return mapProject(refreshed);
  }

  @Post('projects/:id/complete')
  async acceptAndComplete(
    @CurrentUser() current: AuthUser,
    @Param('id') id: string,
    @Body() dto: CompleteProjectDto
  ) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        submission: true,
        organization: { include: { managers: { select: { id: true } } } },
      },
    });
    if (!project) throw new NotFoundException('Project not found.');

    const canManage =
      project.organization.ownerId === current.id ||
      project.organization.managers.some((m) => m.id === current.id);
    if (!canManage) throw new ForbiddenException('Not authorized.');

    const workerId = project.submission?.submittedByUserId ?? project.acceptedApplicantIds[0];
    const now = new Date();

    await this.prisma.workSubmission.upsert({
      where: { projectId: id },
      create: {
        projectId: id,
        submittedByUserId: workerId || current.id,
        note: 'Accepted and marked completed.',
        attachments: [],
        status: 'Approved',
        rating: dto.rating,
        reviewComment: dto.comment?.trim() || null,
        reviewedAt: now,
      },
      update: {
        status: 'Approved',
        rating: dto.rating,
        reviewComment: dto.comment?.trim() || null,
        reviewedAt: now,
      },
    });

    const updated = await this.prisma.project.update({
      where: { id },
      data: { status: 'Completed', completedAt: now.toISOString().slice(0, 10) },
      include: { submission: true },
    });

    if (workerId) {
      await this.prisma.notification.create({
        data: {
          recipientRole: 'user',
          recipientId: workerId,
          title: `Project completed · ${dto.rating}/5`,
          description: `${project.organization.name} accepted your work on ${project.title}.`,
          link: '/my-projects',
        },
      });
    }

    await this.prisma.activity.create({
      data: {
        actorName: project.organization.name,
        action: `completed (${dto.rating}★)`,
        target: project.title,
        category: 'completion',
      },
    });

    return mapProject(updated);
  }
}

