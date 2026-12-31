import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AdminController } from './admin/admin.controller';
import { AuthModule } from './auth/auth.module';
import { BootstrapController } from './bootstrap.controller';
import { NotificationsController } from './notifications/notifications.controller';
import { OrganizationsController } from './organizations/organizations.controller';
import { PrismaModule } from './prisma/prisma.module';
import { ProjectsController } from './projects/projects.controller';
import { UsersController } from './users/users.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, AuthModule],
  controllers: [
    BootstrapController,
    UsersController,
    OrganizationsController,
    ProjectsController,
    NotificationsController,
    AdminController,
  ],
})
export class AppModule {}

