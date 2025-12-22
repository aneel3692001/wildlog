import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import sharp from 'sharp';
import * as Minio from 'minio';
import { ConfigService } from '@nestjs/config';
import { Media, ProcessingStatus } from './entities/media.entity';

@Processor('media-processing')
export class MediaProcessor extends WorkerHost {
  private minioClient: Minio.Client;
  private readonly mediaBucket: string;
  private readonly derivBucket: string;

  constructor(
    @InjectRepository(Media)
    private mediaRepo: Repository<Media>,
    private configService: ConfigService,
  ) {
    super();
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>('S3_ENDPOINT', '192.168.1.199'),
      port: parseInt(this.configService.get<string>('S3_PORT', '9010')),
      useSSL: this.configService.get<string>('S3_USE_SSL', 'false') === 'true',
      accessKey: this.configService.get<string>('S3_ACCESS_KEY'),
      secretKey: this.configService.get<string>('S3_SECRET_KEY'),
    });
    this.mediaBucket = this.configService.get<string>(
      'S3_BUCKET_MEDIA',
      'wildlog-media',
    );
    this.derivBucket = this.configService.get<string>(
      'S3_BUCKET_DERIV',
      'wildlog-derivatives',
    );
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { mediaId, objectKey } = job.data;
    console.log(`Processing media ${mediaId} (${objectKey})...`);

    try {
      // 1. Get original buffer from uploads
      const dataStream = await this.minioClient.getObject(
        this.mediaBucket,
        objectKey,
      );
      const chunks: Buffer[] = [];
      for await (const chunk of dataStream) {
        chunks.push(chunk as Buffer);
      }
      const originalBuffer = Buffer.concat(chunks);

      // 2. Strip EXIF and Generate Derivatives

      const mediumBuffer = await sharp(originalBuffer)
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .toBuffer();

      const thumbnailBuffer = await sharp(originalBuffer)
        .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
        .toBuffer();

      // 3. Upload Derivatives to derivBucket
      const sanitizedKey = `sanitized/${mediaId}.webp`;
      const thumbKey = `thumb/${mediaId}.webp`;

      await this.minioClient.putObject(
        this.derivBucket,
        sanitizedKey,
        mediumBuffer,
        mediumBuffer.length,
        {
          'Content-Type': 'image/webp',
        },
      );

      await this.minioClient.putObject(
        this.derivBucket,
        thumbKey,
        thumbnailBuffer,
        thumbnailBuffer.length,
        {
          'Content-Type': 'image/webp',
        },
      );

      // 4. Update Database
      await this.mediaRepo.update(mediaId, {
        sanitizedObjectKey: sanitizedKey,
        thumbObjectKey: thumbKey,
        sanitizeStatus: ProcessingStatus.DONE,
        thumbStatus: ProcessingStatus.DONE,
      });

      console.log(`Media ${mediaId} processed successfully.`);
    } catch (error) {
      console.error(`Error processing media ${mediaId}:`, error);
      await this.mediaRepo.update(mediaId, {
        sanitizeStatus: ProcessingStatus.FAILED,
        thumbStatus: ProcessingStatus.FAILED,
      });
      throw error;
    }
  }
}
