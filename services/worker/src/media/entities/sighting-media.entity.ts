import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('sighting_media')
export class SightingMedia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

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
