import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('species')
export class Species {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'common_name' })
  commonName: string;

  @Index({ unique: true })
  @Column({ name: 'scientific_name' })
  scientificName: string;

  @Column({ name: 'taxon_group', nullable: true })
  taxonGroup: string; // restricted to mammals/terrestrial animals

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'is_sensitive', default: false })
  isSensitive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
