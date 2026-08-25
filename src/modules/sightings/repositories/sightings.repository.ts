import { Injectable } from '@nestjs/common';
import { Prisma, Sighting } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

export type SightingWithReporter = Sighting & {
  user: { fullName: string } | null;
};

const WITH_REPORTER = { user: { select: { fullName: true } } } as const;

@Injectable()
export class SightingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.SightingCreateInput): Promise<SightingWithReporter> {
    return this.prisma.sighting.create({ data, include: WITH_REPORTER });
  }

  findById(id: string): Promise<SightingWithReporter | null> {
    return this.prisma.sighting.findUnique({
      where: { id },
      include: WITH_REPORTER,
    });
  }

  findManyByReport(reportId: string): Promise<SightingWithReporter[]> {
    return this.prisma.sighting.findMany({
      where: { reportId },
      include: WITH_REPORTER,
      orderBy: { createdAt: 'desc' },
    });
  }

  findManyByUser(userId: string): Promise<SightingWithReporter[]> {
    return this.prisma.sighting.findMany({
      where: { userId },
      include: WITH_REPORTER,
      orderBy: { createdAt: 'desc' },
    });
  }

  delete(id: string): Promise<Sighting> {
    return this.prisma.sighting.delete({ where: { id } });
  }
}
