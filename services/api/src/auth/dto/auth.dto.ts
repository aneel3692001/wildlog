import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Wild Observer' })
  @IsString()
  @IsNotEmpty()
  displayName: string;

  @ApiProperty({ example: 'Jabalpur' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'Madhya Pradesh' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: 'Wild photography enthusiast', required: false })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ example: { instagram: '@wildlog' }, required: false })
  @IsObject()
  @IsOptional()
  socialLinks?: Record<string, string>;
}

export class LoginDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class VerifyDto {
  @ApiProperty({ example: 'verification-token-here' })
  @IsString()
  @IsNotEmpty()
  token: string;
}
