import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { PetsModule } from './modules/pets/pets.module';
import { LostReportsModule } from './modules/lost-reports/lost-reports.module';
import { SightingsModule } from './modules/sightings/sightings.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { MailModule } from './modules/mail/mail.module';
import { FoundReportsModule } from './modules/found-reports/found-reports.module';
import { ContentReportsModule } from './modules/content-reports/content-reports.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Generous global default (any endpoint) — the tighter 5-per-minute
    // limit on login/register/password-recovery is set per-route below.
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 60 }]),
    PrismaModule,
    MailModule,
    UsersModule,
    AuthModule,
    PetsModule,
    LostReportsModule,
    SightingsModule,
    NotificationsModule,
    UploadsModule,
    FoundReportsModule,
    ContentReportsModule,
    AdminModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
