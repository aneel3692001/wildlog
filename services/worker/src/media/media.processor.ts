import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as sharp from 'sharp';
import * as Minio from 'minio';
import { ConfigService } from '@nestjs/config';
import { SightingMedia } from './entities/sighting-media.entity';

@Processor('media-processing')
export class MediaProcessor extends WorkerHost {
  private minioClient: Minio.Client;
  private readonly bucketName: string;

  constructor(
    @InjectRepository(SightingMedia)
    private mediaRepo: Repository<SightingMedia>,
    private configService: ConfigService,
  ) {
    super();
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT', 'localhost'),
      port: parseInt(this.configService.get<string>('MINIO_PORT', '9000')),
      useSSL: this.configService.get<string>('MINIO_USE_SSL') === 'true',
      accessKey: this.configService.get<string>('MINIO_ROOT_USER', 'wildlog_minio'),
      secretKey: this.configService.get<string>('MINIO_ROOT_PASSWORD', 'wildlog_minio_pass'),
    });
    this.bucketName = this.configService.get<string>('MINIO_BUCKET', 'wildlog');
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { mediaId, fileName, mimeType } = job.data;
    console.log(`Processing media ${mediaId} (${fileName})...`);

    try {
      // 1. Get original buffer
      const dataStream = await this.minioClient.getObject(this.bucketName, fileName);
      const chunks = [];
      for await (const chunk of dataStream) {
        chunks.push(chunk);
      }
      const originalBuffer = Buffer.concat(chunks);

      // 2. Strip EXIF and Generate Derivatives
      // Sharp strips EXIF by default unless withMetadata() is called.
      
      const mediumBuffer = await sharp(originalBuffer)
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .toBuffer();

      const thumbnailBuffer = await sharp(originalBuffer)
        .resize(300, 300, { fit: 'inside', withoutEnlargement: true })
        .toBuffer();

      // 3. Upload Derivatives
      const mediumPath = `processed/medium-${mediaId}.webp`;
      const thumbnailPath = `processed/thumb-${mediaId}.webp`;

      await this.minioClient.putObject(this.bucketName, mediumPath, mediumBuffer, mediumBuffer.length, {
        'Content-Type': 'image/webp',
      });

      await this.minioClient.putObject(this.bucketName, thumbnailPath, thumbnailBuffer, thumbnailBuffer.length, {
        'Content-Type': 'image/webp',
      });

      // 4. Update Database
      await this.mediaRepo.update(mediaId, {
        mediumUrl: `${this.bucketName}/${mediumPath}`,
        thumbnailUrl: `${this.bucketName}/${thumbnailPath}`,
        isProcessed: true,
      });

      console.log(`Media ${mediaId} processed successfully.`);
    } catch (error) {
      console.error(`Error processing media ${mediaId}:`, error);
      throw error;
    }
  }
}
