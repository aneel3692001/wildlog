import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService Stabilization', () => {
  let service: AuthService;
  let usersService: jest.Mocked<Partial<UsersService>>;
  let jwtService: jest.Mocked<Partial<JwtService>>;

  beforeEach(async () => {
    usersService = {
      findOneByEmail: jest.fn(),
      create: jest.fn(),
      createProfile: jest.fn(),
      findByVerificationToken: jest.fn(),
      update: jest.fn(),
    };
    jwtService = {
      signAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: { get: jest.fn() } },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('should reject invalid Indian states', async () => {
      const dto = {
        email: 'test@test.com',
        password: 'pass',
        displayName: 'Test',
        city: 'Test',
        state: 'Invalid State' as any,
      };

      await expect(service.register(dto)).rejects.toThrow(BadRequestException);
    });

    it('should reject existing emails', async () => {
      (usersService.findOneByEmail as jest.Mock).mockResolvedValue({ id: '1' } as any);
      const dto = {
        email: 'exists@test.com',
        password: 'pass',
        displayName: 'Test',
        city: 'Test',
        state: 'Madhya Pradesh',
      };

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('login rejections', () => {
    it('should reject non-existent users', async () => {
      (usersService.findOneByEmail as jest.Mock).mockResolvedValue(null);
      await expect(service.login({ email: 'no@test.com', password: '123' })).rejects.toThrow(UnauthorizedException);
    });

    it('should reject invalid passwords', async () => {
      (usersService.findOneByEmail as jest.Mock).mockResolvedValue({ 
        id: '1', 
        passwordHash: await bcrypt.hash('correct', 10) 
      } as any);
      await expect(service.login({ email: 'test@test.com', password: 'wrong' })).rejects.toThrow(UnauthorizedException);
    });
  });
});
