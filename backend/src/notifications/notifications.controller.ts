import { Controller, Get, NotFoundException, Param, Patch } from '@nestjs/common';
import { CurrentUser, type AuthUser } from '../auth/decorators/current-user.decorator';
import { mapNotification } from '../common/mappers';
import { PrismaService } from '../prisma/prisma.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findMine(@CurrentUser() current: AuthUser) {
    const items = await this.prisma.notification.findMany({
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
    });
    return items.map(mapNotification);
  }

  @Patch('read-all')
  async markAllRead(@CurrentUser() current: AuthUser) {
    await this.prisma.notification.updateMany({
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
      data: { read: true },
    });
    return { ok: true };
  }

  @Patch(':id/read')
  async markRead(@CurrentUser() current: AuthUser, @Param('id') id: string) {
    const existing = await this.prisma.notification.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Notification not found.');

    const updated = await this.prisma.notification.update({
      where: { id },
      data: { read: true },
    });
    return mapNotification(updated);
  }
}

