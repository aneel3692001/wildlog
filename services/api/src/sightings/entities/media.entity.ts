import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, Index, JoinColumn } from 'typeorm';
import { Sighting } from './sighting.entity';
import { User } from '../../users/entities/user.entity';

export enum ProcessingStatus {
  PENDING = 'PENDING',
  DONE = 'DONE',
  FAILED = 'FAILED',
}

@Entity('media')
@Index(['bucket', 'objectKey'], { unique: true })
export class Media {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Sighting, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sighting_id' })
  sighting: Sighting;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  bucket: string;

  @Column({ name: 'object_key' })
  objectKey: string;

  @Column({ name: 'content_type' })
  contentType: string;

  @Column({ name: 'size_bytes', type: 'bigint' })
  sizeBytes: number;

  @Column({ nullable: true })
  etag: string;

  @Column({
    name: 'sanitize_status',
    type: 'enum',
    enum: ProcessingStatus,
    default: ProcessingStatus.PENDING,
  })
  sanitizeStatus: ProcessingStatus;

  @Column({
    name: 'thumb_status',
    type: 'enum',
    enum: ProcessingStatus,
    default: ProcessingStatus.PENDING,
  })
  thumbStatus: ProcessingStatus;

  @Column({ name: 'sanitized_object_key', nullable: true })
  sanitizedObjectKey: string;

  @Column({ name: 'thumb_object_key', nullable: true })
  thumbObjectKey: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
