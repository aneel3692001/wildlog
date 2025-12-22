import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { MediaProcessor } from './media/media.processor';
import { SightingMedia } from './media/entities/sighting-media.entity';
import { HotspotService } from './hotspots/hotspot.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../../.env',
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      // ... existing database config ...
      // I'll just use the expanded version below
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5443),
        username: configService.get<string>('POSTGRES_USER', 'wildlog'),
        password: configService.get<string>('POSTGRES_PASSWORD', 'wildlog_pass'),
        database: configService.get<string>('POSTGRES_DB', 'wildlog'),
        entities: [SightingMedia],
        synchronize: false,
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([SightingMedia]),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [MediaProcessor, HotspotService],
})
export class AppModule {}
