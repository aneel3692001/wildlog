import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Injectable()
export class StorageService implements OnModuleInit {
  private minioClient: Minio.Client;
  private readonly mediaBucket: string;
  private readonly derivBucket: string;

  constructor(private configService: ConfigService) {
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>('S3_ENDPOINT', '192.168.1.199'),
      port: parseInt(this.configService.get<string>('S3_PORT', '9010')),
      useSSL: this.configService.get<string>('S3_USE_SSL', 'false') === 'true',
      accessKey: this.configService.get<string>('S3_ACCESS_KEY'),
      secretKey: this.configService.get<string>('S3_SECRET_KEY'),
    });
    this.mediaBucket = this.configService.get<string>('S3_BUCKET_MEDIA', 'wildlog-media');
    this.derivBucket = this.configService.get<string>('S3_BUCKET_DERIV', 'wildlog-derivatives');
  }

  getMediaBucket() {
    return this.mediaBucket;
  }

  getDerivBucket() {
    return this.derivBucket;
  }

  async onModuleInit() {
    const buckets = [this.mediaBucket, this.derivBucket];
    for (const bucket of buckets) {
      const exists = await this.minioClient.bucketExists(bucket);
      if (!exists) {
        await this.minioClient.makeBucket(bucket);
        console.log(`Bucket ${bucket} created.`);
      }
    }
  }

  async getPresignedUrl(bucket: string, key: string, contentType: string, expires = 300) {
    return this.minioClient.presignedPutObject(bucket, key, expires);
  }

  async headObject(bucket: string, key: string) {
    return this.minioClient.statObject(bucket, key);
  }

  async getObjectStream(bucket: string, key: string) {
    return this.minioClient.getObject(bucket, key);
  }

  async uploadFile(fileName: string, file: Buffer, mimeType: string) {
    await this.minioClient.putObject(this.mediaBucket, fileName, file, file.length, {
      'Content-Type': mimeType,
    });
    return `${this.mediaBucket}/${fileName}`;
  }

  async getFileUrl(fileName: string) {
    return `/api/v1/media/stream?key=${fileName}`;
  }
}
