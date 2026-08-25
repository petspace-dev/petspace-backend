import { Injectable } from '@nestjs/common';
import { Pet, Prisma, PetStatus } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class PetsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.PetCreateInput): Promise<Pet> {
    return this.prisma.pet.create({ data });
  }

  findById(id: string): Promise<Pet | null> {
    return this.prisma.pet.findUnique({ where: { id } });
  }

  findManyByOwner(ownerId: string): Promise<Pet[]> {
    return this.prisma.pet.findMany({
      where: { ownerId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  update(id: string, data: Prisma.PetUpdateInput): Promise<Pet> {
    return this.prisma.pet.update({ where: { id }, data });
  }

  updateStatus(id: string, status: PetStatus): Promise<Pet> {
    return this.prisma.pet.update({ where: { id }, data: { status } });
  }

  softDelete(id: string): Promise<Pet> {
    return this.prisma.pet.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
