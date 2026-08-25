import { Pet, PetSex, PetStatus } from '@prisma/client';

export class PetResponseDto {
  id: string;
  ownerId: string;
  name: string;
  species: string;
  breed: string | null;
  sex: PetSex;
  birthDate: Date | null;
  color: string | null;
  description: string | null;
  imageUrls: string[];
  status: PetStatus;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;

  static fromEntity(pet: Pet): PetResponseDto {
    const dto = new PetResponseDto();
    dto.id = pet.id;
    dto.ownerId = pet.ownerId;
    dto.name = pet.name;
    dto.species = pet.species;
    dto.breed = pet.breed;
    dto.sex = pet.sex;
    dto.birthDate = pet.birthDate;
    dto.color = pet.color;
    dto.description = pet.description;
    dto.imageUrls = pet.imageUrls;
    dto.status = pet.status;
    dto.deletedAt = pet.deletedAt;
    dto.createdAt = pet.createdAt;
    dto.updatedAt = pet.updatedAt;
    return dto;
  }
}
