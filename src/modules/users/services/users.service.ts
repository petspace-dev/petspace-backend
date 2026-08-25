import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma, User, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { UsersRepository } from '../repositories/users.repository';
import { MailService } from '../../mail/services/mail.service';
import { UploadsService } from '../../uploads/services/uploads.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UpdateLocationDto } from '../dto/update-location.dto';
import { UserResponseDto } from '../dto/user-response.dto';

const PASSWORD_SALT_ROUNDS = 10;
const RESET_CODE_TTL_MINUTES = 15;
const MAX_RESET_ATTEMPTS = 5;

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly mailService: MailService,
    private readonly uploadsService: UploadsService,
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    const existing = await this.usersRepository.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('email is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, PASSWORD_SALT_ROUNDS);

    try {
      const user = await this.usersRepository.create({
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        passwordHash,
      });
      return UserResponseDto.fromEntity(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('email is already registered');
      }
      throw error;
    }
  }

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('user not found');
    }
    return UserResponseDto.fromEntity(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const existing = await this.usersRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('user not found');
    }
    const user = await this.usersRepository.update(id, {
      fullName: dto.fullName,
      phone: dto.phone,
      avatarUrl: dto.avatarUrl,
    });

    if (
      dto.avatarUrl !== undefined &&
      existing.avatarUrl &&
      existing.avatarUrl !== dto.avatarUrl
    ) {
      void this.uploadsService.deleteByUrls([existing.avatarUrl]);
    }

    return UserResponseDto.fromEntity(user);
  }

  async remove(id: string): Promise<void> {
    await this.assertExists(id);
    const imageUrls = await this.collectOwnedImageUrls(id);
    await this.usersRepository.delete(id);
    void this.uploadsService.deleteByUrls(imageUrls);
  }

  /** Every image this user is responsible for, across all their content —
   * gathered before the cascade delete removes the rows that reference
   * them, so the storage cleanup knows what to remove. */
  private async collectOwnedImageUrls(userId: string): Promise<string[]> {
    const [user, pets, reports, foundReports, sightings] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { avatarUrl: true },
      }),
      this.prisma.pet.findMany({
        where: { ownerId: userId },
        select: { imageUrls: true },
      }),
      this.prisma.lostReport.findMany({
        where: { ownerId: userId },
        select: { imageUrls: true },
      }),
      this.prisma.foundReport.findMany({
        where: { reporterId: userId },
        select: { imageUrls: true },
      }),
      this.prisma.sighting.findMany({
        where: { userId },
        select: { imageUrl: true },
      }),
    ]);

    const urls: string[] = [];
    if (user?.avatarUrl) urls.push(user.avatarUrl);
    pets.forEach((pet) => urls.push(...pet.imageUrls));
    reports.forEach((report) => urls.push(...report.imageUrls));
    foundReports.forEach((report) => urls.push(...report.imageUrls));
    sightings.forEach((sighting) => {
      if (sighting.imageUrl) urls.push(sighting.imageUrl);
    });
    return urls;
  }

  async updateLocation(id: string, dto: UpdateLocationDto): Promise<void> {
    await this.usersRepository.updateLocation(id, dto.latitude, dto.longitude);
  }

  findNearbyUserIds(
    latitude: number,
    longitude: number,
    radiusKm: number,
    excludeUserId: string,
  ): Promise<string[]> {
    return this.usersRepository.findNearbyUserIds(
      latitude,
      longitude,
      radiusKm,
      excludeUserId,
    );
  }

  async validateCredentials(email: string, password: string): Promise<User> {
    const user = await this.usersRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('invalid credentials');
    }

    return user;
  }

  /** Always resolves without revealing whether the email exists. */
  async forgotPassword(email: string): Promise<void> {
    const user = await this.usersRepository.findByEmail(email);
    if (!user) {
      return;
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const resetCodeHash = await bcrypt.hash(code, PASSWORD_SALT_ROUNDS);
    const resetCodeExpiresAt = new Date(
      Date.now() + RESET_CODE_TTL_MINUTES * 60_000,
    );

    await this.usersRepository.update(user.id, {
      resetCodeHash,
      resetCodeExpiresAt,
      resetAttempts: 0,
    });

    await this.mailService.sendPasswordResetCode(user.email, code);
  }

  async resetPassword(
    email: string,
    code: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.usersRepository.findByEmail(email);
    if (!user || !user.resetCodeHash || !user.resetCodeExpiresAt) {
      throw new UnauthorizedException('invalid or expired code');
    }
    if (user.resetCodeExpiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('invalid or expired code');
    }
    if (user.resetAttempts >= MAX_RESET_ATTEMPTS) {
      throw new UnauthorizedException(
        'too many attempts — request a new code',
      );
    }

    const matches = await bcrypt.compare(code, user.resetCodeHash);
    if (!matches) {
      await this.usersRepository.update(user.id, {
        resetAttempts: { increment: 1 },
      });
      throw new UnauthorizedException('invalid or expired code');
    }

    const passwordHash = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS);
    await this.usersRepository.update(user.id, {
      passwordHash,
      resetCodeHash: null,
      resetCodeExpiresAt: null,
      resetAttempts: 0,
    });
  }

  async findAllForAdmin(search?: string): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.findManyForAdmin(search);
    return users.map((user) => UserResponseDto.fromEntity(user));
  }

  async updateRole(id: string, role: UserRole): Promise<UserResponseDto> {
    await this.assertExists(id);
    const user = await this.usersRepository.update(id, { role });
    return UserResponseDto.fromEntity(user);
  }

  private async assertExists(id: string): Promise<void> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('user not found');
    }
  }
}
