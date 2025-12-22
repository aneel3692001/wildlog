import { IsNotEmpty, IsString, IsNumber, IsEnum, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AllowedContentTypes {
  JPEG = 'image/jpeg',
  JPG = 'image/jpg',
  PNG = 'image/png',
}

export class PresignUploadDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  filename: string;

  @ApiProperty({ enum: AllowedContentTypes })
  @IsEnum(AllowedContentTypes)
  contentType: string;

  @ApiProperty()
  @IsNumber()
  @Max(10 * 1024 * 1024) // 10MB
  sizeBytes: number;
}

export class ConfirmUploadDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  objectKey: string;

  @ApiProperty({ enum: AllowedContentTypes })
  @IsEnum(AllowedContentTypes)
  contentType: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  sizeBytes: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  etag: string;
}
