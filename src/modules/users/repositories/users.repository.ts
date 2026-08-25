import { Injectable } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return this.prisma.user.update({ where: { id }, data });
  }

  delete(id: string): Promise<User> {
    return this.prisma.user.delete({ where: { id } });
  }

  updateLocation(
    id: string,
    latitude: number,
    longitude: number,
  ): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        lastLatitude: latitude,
        lastLongitude: longitude,
        lastLocationAt: new Date(),
      },
    });
  }

  findManyForAdmin(search?: string): Promise<User[]> {
    return this.prisma.user.findMany({
      where: search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async findNearbyUserIds(
    latitude: number,
    longitude: number,
    radiusKm: number,
    excludeUserId: string,
  ): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM "User"
      WHERE id != ${excludeUserId}
        AND "lastLatitude" IS NOT NULL
        AND "lastLongitude" IS NOT NULL
        AND "lastLocationAt" > NOW() - INTERVAL '30 days'
        AND (
          6371 * acos(
            LEAST(1, GREATEST(-1,
              cos(radians(${latitude}::float8)) * cos(radians("lastLatitude"::float8)) *
              cos(radians("lastLongitude"::float8) - radians(${longitude}::float8)) +
              sin(radians(${latitude}::float8)) * sin(radians("lastLatitude"::float8))
            ))
          )
        ) <= ${radiusKm}::float8
    `;
    return rows.map((row) => row.id);
  }
}
