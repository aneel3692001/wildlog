import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { Species } from '../../species/entities/species.entity';
import { ProtectedArea } from '../../places/entities/protected-area.entity';
import { ProtectedAreaGate } from '../../places/entities/protected-area-gate.entity';

@Entity('hotspot_aggregates')
@Index(['species', 'protectedArea', 'protectedAreaGate', 'dateWindow'])
export class HotspotAggregate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Species)
  species: Species;

  @Column({ default: '7d' }) // 7d or 30d
  dateWindow: string;

  @Column({ nullable: true })
  gridId: string; // For outside protected areas

  @ManyToOne(() => ProtectedArea, { nullable: true })
  protectedArea: ProtectedArea;

  @ManyToOne(() => ProtectedAreaGate, { nullable: true })
  protectedAreaGate: ProtectedAreaGate;

  @Column({ default: 0 })
  sightingCount: number;

  @Column({ default: 0 })
  totalAnimalCount: number;

  @UpdateDateColumn()
  updatedAt: Date;
}
