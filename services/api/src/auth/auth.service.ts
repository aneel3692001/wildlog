import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto, LoginDto, VerifyDto } from './dto/auth.dto';
import { v4 as uuidv4 } from 'uuid';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 
  'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 
  'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
];

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    if (!INDIAN_STATES.includes(registerDto.state)) {
      throw new BadRequestException('Invalid India state');
    }

    const existingUser = await this.usersService.findOneByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const verificationToken = uuidv4().split('-')[0].toUpperCase(); // Simple 8-char token for MVP

    const user = await this.usersService.create({
      email: registerDto.email,
      passwordHash: hashedPassword,
      isVerified: false,
      emailVerificationToken: verificationToken,
    });

    await this.usersService.createProfile({
      user,
      displayName: registerDto.displayName,
      city: registerDto.city,
      state: registerDto.state,
      bio: registerDto.bio,
      socialLinks: registerDto.socialLinks,
    });

    return {
      message: 'Registration successful. Please verify your email.',
      verificationToken, // Returning it for MVP convenience, usually sent via email
      userId: user.id,
    };
  }

  async verify(verifyDto: VerifyDto) {
    const user = await this.usersService.findByVerificationToken(verifyDto.token);
    if (!user) {
      throw new BadRequestException('Invalid verification token');
    }

    await this.usersService.update(user.id, {
      isVerified: true,
      emailVerificationToken: null,
    });

    return { message: 'Email verified successfully' };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findOneByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role,
      isVerified: user.isVerified
    };
    return {
      access_token: await this.jwtService.signAsync(payload),
      isVerified: user.isVerified,
    };
  }

  async getProfile(userId: string) {
    const user = await this.usersService.findOneById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const profile = await this.usersService.findProfileByUserId(userId);

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      profile,
      createdAt: user.createdAt,
    };
  }
}
