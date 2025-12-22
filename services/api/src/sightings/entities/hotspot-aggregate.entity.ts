import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn, Index, JoinColumn } from 'typeorm';
import { Species } from '../../species/entities/species.entity';
import { ProtectedArea } from '../../places/entities/protected-area.entity';
import { Gate } from '../../places/entities/gate.entity';

@Entity('hotspot_aggregates')
@Index(['species', 'protectedArea', 'gate', 'dateWindow'])
export class HotspotAggregate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Species)
  @JoinColumn({ name: 'species_id' })
  species: Species;

  @Column({ name: 'date_window', default: '7d' }) // 7d or 30d
  dateWindow: string;

  @Column({ name: 'grid_id', nullable: true })
  gridId: string; // For outside protected areas

  @ManyToOne(() => ProtectedArea, { nullable: true })
  @JoinColumn({ name: 'protected_area_id' })
  protectedArea: ProtectedArea;

  @ManyToOne(() => Gate, { nullable: true })
  @JoinColumn({ name: 'gate_id' })
  gate: Gate;

  @Column({ name: 'sighting_count', default: 0 })
  sightingCount: number;

  @Column({ name: 'total_animal_count', default: 0 })
  totalAnimalCount: number;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
