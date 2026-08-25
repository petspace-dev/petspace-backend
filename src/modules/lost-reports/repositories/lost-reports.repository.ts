import { Injectable } from '@nestjs/common';
import { LostReport, Prisma, ReportStatus } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

export interface LostReportFilter {
  petId?: string;
  ownerId?: string;
  species?: string;
  q?: string;
  minLat?: number;
  maxLat?: number;
  minLng?: number;
  maxLng?: number;
  status?: ReportStatus;
}

@Injectable()
export class LostReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  createWithPetLost(
    data: Prisma.LostReportCreateInput,
    petId: string,
  ): Promise<LostReport> {
    return this.prisma.$transaction(async (tx) => {
      const report = await tx.lostReport.create({ data });
      await tx.pet.update({ where: { id: petId }, data: { status: 'LOST' } });
      return report;
    });
  }

  findById(id: string): Promise<LostReport | null> {
    return this.prisma.lostReport.findUnique({ where: { id } });
  }

  findMany(filter: LostReportFilter): Promise<LostReport[]> {
    const petConditions: Prisma.PetWhereInput[] = [];
    if (filter.species) {
      petConditions.push({
        species: { equals: filter.species, mode: 'insensitive' },
      });
    }
    if (filter.q) {
      petConditions.push({
        OR: [
          { name: { contains: filter.q, mode: 'insensitive' } },
          { species: { contains: filter.q, mode: 'insensitive' } },
          { breed: { contains: filter.q, mode: 'insensitive' } },
          { color: { contains: filter.q, mode: 'insensitive' } },
        ],
      });
    }

    const where: Prisma.LostReportWhereInput = {
      ...(filter.petId ? { petId: filter.petId } : {}),
      ...(filter.ownerId ? { ownerId: filter.ownerId } : {}),
      ...(filter.status ? { status: filter.status } : {}),
      ...(petConditions.length ? { pet: { is: { AND: petConditions } } } : {}),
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

    return this.prisma.lostReport.findMany({
      where,
      orderBy: { lostAt: 'desc' },
    });
  }

  update(id: string, data: Prisma.LostReportUpdateInput): Promise<LostReport> {
    return this.prisma.lostReport.update({ where: { id }, data });
  }

  closeWithPetSafe(id: string): Promise<LostReport> {
    return this.prisma.$transaction(async (tx) => {
      const report = await tx.lostReport.update({
        where: { id },
        data: { status: 'CLOSED' },
      });
      await tx.pet.update({
        where: { id: report.petId },
        data: { status: 'SAFE' },
      });
      return report;
    });
  }

  delete(id: string): Promise<LostReport> {
    return this.prisma.lostReport.delete({ where: { id } });
  }
}
