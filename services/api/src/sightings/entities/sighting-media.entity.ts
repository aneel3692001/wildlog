import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn } from 'typeorm';
import { Sighting } from './sighting.entity';

@Entity('sighting_media')
export class SightingMedia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Sighting, { onDelete: 'CASCADE' })
  sighting: Sighting;

  @Column()
  originalUrl: string;

  @Column({ nullable: true })
  mediumUrl: string;

  @Column({ nullable: true })
  thumbnailUrl: string;

  @Column()
  mimeType: string;

  @Column({ default: false })
  isProcessed: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
