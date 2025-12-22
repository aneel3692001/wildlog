import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DataSource } from 'typeorm';

@Injectable()
export class HotspotService {
  private readonly logger = new Logger(HotspotService.name);

  constructor(private dataSource: DataSource) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleCron() {
    this.logger.debug('Running hotspot aggregation...');
    await this.aggregateHotspots('7d');
    await this.aggregateHotspots('30d');
  }

  async aggregateHotspots(window: string) {
    const days = window === '7d' ? 7 : 30;

    // 1. Inside Protected Areas Aggregation
    await this.dataSource.query(
      `
      INSERT INTO hotspot_aggregates (id, "speciesId", "dateWindow", "protectedAreaId", "protectedAreaGateId", "sightingCount", "totalAnimalCount", "updatedAt")
      SELECT 
        gen_random_uuid(),
        "speciesId",
        $1,
        "protectedAreaId",
        "protectedAreaGateId",
        COUNT(*),
        SUM(count),
        NOW()
      FROM sightings
      WHERE "isInsideProtectedArea" = true
        AND "observedAt" >= NOW() - INTERVAL '${days} days'
      GROUP BY "speciesId", "protectedAreaId", "protectedAreaGateId"
      ON CONFLICT ("speciesId", "protectedAreaId", "protectedAreaGateId", "dateWindow") 
      DO UPDATE SET 
        "sightingCount" = EXCLUDED."sightingCount",
        "totalAnimalCount" = EXCLUDED."totalAnimalCount",
        "updatedAt" = EXCLUDED."updatedAt";
    `,
      [window],
    );

    // 2. Outside Protected Areas Aggregation (Grid-based)
    // Using ST_SnapToGrid for simple grid aggregation
    await this.dataSource.query(
      `
      INSERT INTO hotspot_aggregates (id, "speciesId", "dateWindow", "gridId", "sightingCount", "totalAnimalCount", "updatedAt")
      SELECT 
        gen_random_uuid(),
        "speciesId",
        $1,
        CONCAT(ST_X(ST_SnapToGrid(location, 0.1)), ',', ST_Y(ST_SnapToGrid(location, 0.1))),
        COUNT(*),
        SUM(count),
        NOW()
      FROM sightings
      WHERE "isInsideProtectedArea" = false
        AND location IS NOT NULL
        AND "observedAt" >= NOW() - INTERVAL '${days} days'
      GROUP BY "speciesId", ST_SnapToGrid(location, 0.1)
      ON CONFLICT ("speciesId", "gridId", "dateWindow") 
      DO UPDATE SET 
        "sightingCount" = EXCLUDED."sightingCount",
        "totalAnimalCount" = EXCLUDED."totalAnimalCount",
        "updatedAt" = EXCLUDED."updatedAt";
    `,
      [window],
    );
  }
}
