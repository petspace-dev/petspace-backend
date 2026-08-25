import { Injectable } from '@nestjs/common';
import { ContentReport, ContentReportStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class ContentReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.ContentReportCreateInput): Promise<ContentReport> {
    return this.prisma.contentReport.create({ data });
  }

  findById(id: string): Promise<ContentReport | null> {
    return this.prisma.contentReport.findUnique({ where: { id } });
  }

  findMany(status?: ContentReportStatus): Promise<ContentReport[]> {
    return this.prisma.contentReport.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  updateStatus(
    id: string,
    status: ContentReportStatus,
  ): Promise<ContentReport> {
    return this.prisma.contentReport.update({
      where: { id },
      data: { status, reviewedAt: new Date() },
    });
  }

  count(status?: ContentReportStatus): Promise<number> {
    return this.prisma.contentReport.count({
      where: status ? { status } : undefined,
    });
  }
}
