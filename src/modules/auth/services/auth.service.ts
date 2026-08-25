import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../users/services/users.service';
import { CreateUserDto } from '../../users/dto/create-user.dto';
import { UserResponseDto } from '../../users/dto/user-response.dto';
import { ForgotPasswordDto } from '../../users/dto/forgot-password.dto';
import { ResetPasswordDto } from '../../users/dto/reset-password.dto';
import { LoginDto } from '../dto/login.dto';
import { AuthResponseDto } from '../dto/auth-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: CreateUserDto): Promise<AuthResponseDto> {
    const user = await this.usersService.create(dto);
    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.usersService.validateCredentials(
      dto.email,
      dto.password,
    );
    return this.buildAuthResponse(UserResponseDto.fromEntity(user));
  }

  forgotPassword(dto: ForgotPasswordDto): Promise<void> {
    return this.usersService.forgotPassword(dto.email);
  }

  resetPassword(dto: ResetPasswordDto): Promise<void> {
    return this.usersService.resetPassword(dto.email, dto.code, dto.newPassword);
  }

  private buildAuthResponse(user: UserResponseDto): AuthResponseDto {
    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
    });
    return { accessToken, user };
  }
}
