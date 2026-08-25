import { Injectable } from '@nestjs/common';
import { DeviceToken, Prisma } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class DeviceTokensRepository {
  constructor(private readonly prisma: PrismaService) {}

  upsert(
    userId: string,
    token: string,
    platform: string,
  ): Promise<DeviceToken> {
    return this.prisma.deviceToken.upsert({
      where: { token },
      create: { userId, token, platform },
      update: { userId, platform },
    });
  }

  findByToken(token: string): Promise<DeviceToken | null> {
    return this.prisma.deviceToken.findUnique({ where: { token } });
  }

  findManyByUserId(userId: string): Promise<DeviceToken[]> {
    return this.prisma.deviceToken.findMany({ where: { userId } });
  }

  delete(token: string): Promise<DeviceToken> {
    return this.prisma.deviceToken.delete({ where: { token } });
  }

  deleteMany(tokens: string[]): Promise<Prisma.BatchPayload> {
    return this.prisma.deviceToken.deleteMany({
      where: { token: { in: tokens } },
    });
  }
}
