import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Injectable()
export class StorageService implements OnModuleInit {
  private minioClient: Minio.Client;
  private readonly bucketName: string;

  constructor(private configService: ConfigService) {
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT', 'localhost'),
      port: parseInt(this.configService.get<string>('MINIO_PORT', '9000')),
      useSSL: this.configService.get<string>('MINIO_USE_SSL') === 'true',
      accessKey: this.configService.get<string>('MINIO_ROOT_USER', 'wildlog_minio'),
      secretKey: this.configService.get<string>('MINIO_ROOT_PASSWORD', 'wildlog_minio_pass'),
    });
    this.bucketName = this.configService.get<string>('MINIO_BUCKET', 'wildlog');
  }

  async onModuleInit() {
    const exists = await this.minioClient.bucketExists(this.bucketName);
    if (!exists) {
      await this.minioClient.makeBucket(this.bucketName);
      console.log(`Bucket ${this.bucketName} created.`);
    }
  }

  async uploadFile(fileName: string, file: Buffer, mimeType: string) {
    await this.minioClient.putObject(this.bucketName, fileName, file, file.length, {
      'Content-Type': mimeType,
    });
    return `${this.bucketName}/${fileName}`;
  }

  async getFileUrl(fileName: string) {
    // In production, this would return a Cloudfront/CDN URL or a signed URL.
    // For MVP, returning the MinIO path.
    return `/storage/${fileName}`;
  }
}
