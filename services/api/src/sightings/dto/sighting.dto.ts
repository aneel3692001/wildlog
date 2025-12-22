import { IsNumber, IsString, IsOptional, IsArray, IsDateString, IsUUID, IsBoolean, Min, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SafariSession } from '../entities/sighting.entity';

export class CreateSightingDto {
  @ApiProperty()
  @IsUUID()
  speciesId: string;

  @ApiProperty({ default: 1 })
  @IsNumber()
  @Min(1)
  count: number;

  @ApiProperty({ required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  behaviorTags?: string[];

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  sex?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  ageClass?: string;

  @ApiProperty()
  @IsDateString()
  observedAt: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @ApiProperty({ default: false })
  @IsBoolean()
  isInsideProtectedArea: boolean;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  protectedAreaId?: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  protectedAreaGateId?: string;

  @ApiProperty({ required: false, enum: SafariSession, example: 'MORNING' })
  @IsEnum(SafariSession)
  @IsOptional()
  safariSession?: SafariSession;
}
