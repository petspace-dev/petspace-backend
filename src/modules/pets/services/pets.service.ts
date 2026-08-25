import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Pet } from '@prisma/client';
import { PetsRepository } from '../repositories/pets.repository';
import { UploadsService } from '../../uploads/services/uploads.service';
import { CreatePetDto } from '../dto/create-pet.dto';
import { UpdatePetDto } from '../dto/update-pet.dto';
import { PetResponseDto } from '../dto/pet-response.dto';

@Injectable()
export class PetsService {
  constructor(
    private readonly petsRepository: PetsRepository,
    private readonly uploadsService: UploadsService,
  ) {}

  async create(ownerId: string, dto: CreatePetDto): Promise<PetResponseDto> {
    const pet = await this.petsRepository.create({
      name: dto.name,
      species: dto.species,
      breed: dto.breed,
      sex: dto.sex,
      birthDate: dto.birthDate,
      color: dto.color,
      description: dto.description,
      imageUrls: dto.imageUrls ?? [],
      owner: { connect: { id: ownerId } },
    });
    return PetResponseDto.fromEntity(pet);
  }

  async findById(id: string): Promise<PetResponseDto> {
    const pet = await this.findEntityById(id);
    return PetResponseDto.fromEntity(pet);
  }

  async findMine(ownerId: string): Promise<PetResponseDto[]> {
    const pets = await this.petsRepository.findManyByOwner(ownerId);
    return pets.map((pet) => PetResponseDto.fromEntity(pet));
  }

  async update(
    ownerId: string,
    id: string,
    dto: UpdatePetDto,
  ): Promise<PetResponseDto> {
    const existing = await this.assertEditable(id, ownerId);
    const pet = await this.petsRepository.update(id, {
      name: dto.name,
      species: dto.species,
      breed: dto.breed,
      sex: dto.sex,
      birthDate: dto.birthDate,
      color: dto.color,
      description: dto.description,
      imageUrls: dto.imageUrls,
    });

    if (dto.imageUrls !== undefined) {
      const removed = existing.imageUrls.filter(
        (url) => !dto.imageUrls!.includes(url),
      );
      void this.uploadsService.deleteByUrls(removed);
    }

    return PetResponseDto.fromEntity(pet);
  }

  async remove(ownerId: string, id: string): Promise<void> {
    const pet = await this.assertEditable(id, ownerId);
    if (pet.status === 'LOST') {
      throw new ConflictException(
        'cannot delete a pet with an active lost report — close the report first',
      );
    }
    await this.petsRepository.softDelete(id);
  }

  async findEntityById(id: string): Promise<Pet> {
    const pet = await this.petsRepository.findById(id);
    if (!pet) {
      throw new NotFoundException('pet not found');
    }
    return pet;
  }

  async assertOwnership(id: string, ownerId: string): Promise<Pet> {
    const pet = await this.findEntityById(id);
    if (pet.ownerId !== ownerId) {
      throw new ForbiddenException('you do not own this pet');
    }
    return pet;
  }

  /** Like assertOwnership, but also rejects pets that were soft-deleted —
   * used before any write operation (including creating a new lost report).
   * Reads (findById) stay unrestricted so old lost reports can still show
   * the pet that was later removed. */
  async assertEditable(id: string, ownerId: string): Promise<Pet> {
    const pet = await this.assertOwnership(id, ownerId);
    if (pet.deletedAt) {
      throw new NotFoundException('pet not found');
    }
    return pet;
  }
}
