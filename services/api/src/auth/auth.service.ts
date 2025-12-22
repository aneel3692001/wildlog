import { Injectable, UnauthorizedException, ConflictException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto, LoginDto, VerifyDto } from './dto/auth.dto';
import { randomUUID } from 'crypto';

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
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto) {
    if (!INDIAN_STATES.includes(registerDto.state)) {
      this.logger.warn(`Registration rejected: Invalid state "${registerDto.state}" for email ${registerDto.email}`);
      throw new BadRequestException('Invalid India state');
    }

    const existingUser = await this.usersService.findOneByEmail(registerDto.email);
    if (existingUser) {
      this.logger.warn(`Registration rejected: Email already exists - ${registerDto.email}`);
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const verificationToken = randomUUID().split('-')[0].toUpperCase();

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

    this.logger.log(`User registered: ${user.id} (${user.email})`);

    return {
      message: 'Registration successful. Please verify your email.',
      verificationToken,
      userId: user.id,
    };
  }

  async verify(verifyDto: VerifyDto) {
    const user = await this.usersService.findByVerificationToken(verifyDto.token);
    if (!user) {
      this.logger.warn(`Verification failed: Invalid token ${verifyDto.token}`);
      throw new BadRequestException('Invalid verification token');
    }

    await this.usersService.update(user.id, {
      isVerified: true,
      emailVerificationToken: null,
    });

    this.logger.log(`Email verified for user: ${user.id}`);

    return { message: 'Email verified successfully' };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findOneByEmail(loginDto.email);
    if (!user) {
      this.logger.warn(`Login failed: User not found - ${loginDto.email}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isPasswordValid) {
      this.logger.warn(`Login failed: Invalid password for ${loginDto.email}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role,
      isVerified: user.isVerified
    };

    this.logger.log(`User logged in: ${user.id}`);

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
