import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn } from 'typeorm';
import { Sighting } from './sighting.entity';

export enum MediaStatus {
  PENDING = 'PENDING',
  PROCESSED = 'PROCESSED',
  FAILED = 'FAILED',
}

@Entity('sighting_media')
export class SightingMedia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Sighting, { onDelete: 'CASCADE' })
  sighting: Sighting;

  @Column({ nullable: true })
  originalUrl: string;

  @Column({ nullable: true })
  mediumUrl: string;

  @Column({ nullable: true })
  thumbnailUrl: string;

  @Column()
  mimeType: string;

  @Column({ nullable: true })
  objectKey: string;

  @Column({ type: 'bigint', nullable: true })
  sizeBytes: number;

  @Column({ nullable: true })
  userId: string;

  @Column({
    type: 'enum',
    enum: MediaStatus,
    default: MediaStatus.PENDING,
  })
  status: MediaStatus;

  @Column({ default: false })
  isProcessed: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
