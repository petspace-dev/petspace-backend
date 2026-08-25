import { Injectable } from '@nestjs/common';
import { FoundReport, FoundReportStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

export interface FoundReportFilter {
  species?: string;
  q?: string;
  status?: FoundReportStatus;
  minLat?: number;
  maxLat?: number;
  minLng?: number;
  maxLng?: number;
}

@Injectable()
export class FoundReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.FoundReportCreateInput): Promise<FoundReport> {
    return this.prisma.foundReport.create({ data });
  }

  findById(id: string): Promise<FoundReport | null> {
    return this.prisma.foundReport.findUnique({ where: { id } });
  }

  findMany(filter: FoundReportFilter): Promise<FoundReport[]> {
    const where: Prisma.FoundReportWhereInput = {
      status: filter.status ?? FoundReportStatus.OPEN,
      ...(filter.species
        ? { species: { equals: filter.species, mode: 'insensitive' } }
        : {}),
      ...(filter.q
        ? {
            OR: [
              { species: { contains: filter.q, mode: 'insensitive' } },
              { color: { contains: filter.q, mode: 'insensitive' } },
              { animalCondition: { contains: filter.q, mode: 'insensitive' } },
              { description: { contains: filter.q, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(filter.minLat !== undefined || filter.maxLat !== undefined
        ? {
            latitude: {
              ...(filter.minLat !== undefined ? { gte: filter.minLat } : {}),
              ...(filter.maxLat !== undefined ? { lte: filter.maxLat } : {}),
            },
          }
        : {}),
      ...(filter.minLng !== undefined || filter.maxLng !== undefined
        ? {
            longitude: {
              ...(filter.minLng !== undefined ? { gte: filter.minLng } : {}),
              ...(filter.maxLng !== undefined ? { lte: filter.maxLng } : {}),
            },
          }
        : {}),
    };

    return this.prisma.foundReport.findMany({
      where,
      orderBy: { foundAt: 'desc' },
    });
  }

  update(
    id: string,
    data: Prisma.FoundReportUpdateInput,
  ): Promise<FoundReport> {
    return this.prisma.foundReport.update({ where: { id }, data });
  }

  resolve(id: string): Promise<FoundReport> {
    return this.prisma.foundReport.update({
      where: { id },
      data: { status: FoundReportStatus.RESOLVED },
    });
  }

  delete(id: string): Promise<FoundReport> {
    return this.prisma.foundReport.delete({ where: { id } });
  }
}
