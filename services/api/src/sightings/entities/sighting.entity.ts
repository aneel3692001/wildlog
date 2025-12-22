import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, Index, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Species } from '../../species/entities/species.entity';
import { ProtectedArea } from '../../places/entities/protected-area.entity';
import { Gate } from '../../places/entities/gate.entity';
import { Media } from './media.entity';

export enum SightingLocationType {
  PROTECTED_AREA = 'PROTECTED_AREA',
  NON_PROTECTED = 'NON_PROTECTED',
}

export enum SafariSession {
  MORNING = 'MORNING',
  AFTERNOON = 'AFTERNOON',
  EVENING = 'EVENING',
  NIGHT = 'NIGHT',
  FULL_DAY = 'FULL_DAY',
}

@Entity('sightings')
export class Sighting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Species)
  @JoinColumn({ name: 'species_id' })
  species: Species;

  @Column({ default: 1 })
  count: number;

  @Column({ nullable: true })
  sex: string;

  @Column({ name: 'age_class', nullable: true })
  ageClass: string;

  @Column({ name: 'behavior_tags', type: 'simple-array', nullable: true })
  behaviorTags: string[];

  @Index()
  @Column({ name: 'observed_at', type: 'timestamp with time zone' })
  observedAt: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({
    name: 'location_type',
    type: 'enum',
    enum: SightingLocationType,
  })
  locationType: SightingLocationType;

  @ManyToOne(() => ProtectedArea, { nullable: true })
  @JoinColumn({ name: 'protected_area_id' })
  protectedArea: ProtectedArea | null;

  @ManyToOne(() => Gate, { nullable: true })
  @JoinColumn({ name: 'gate_id' })
  gate: Gate | null;

  @Column({
    name: 'safari_session',
    type: 'enum',
    enum: SafariSession,
    nullable: true,
  })
  safariSession: SafariSession | null;

  @Column({ name: 'raw_lat', type: 'double precision', nullable: true })
  rawLat: number;

  @Column({ name: 'raw_lng', type: 'double precision', nullable: true })
  rawLng: number;

  @Index({ spatial: true })
  @Column({
    name: 'raw_point',
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  rawPoint: any;

  @Column({ name: 'public_grid_id', nullable: true })
  publicGridId: string | null;

  @Column({ name: 'public_area_label', nullable: true })
  publicAreaLabel: string; // e.g., "Kanha - Khatia - Morning"

  @Column({ name: 'is_inside_protected_area', default: false })
  isInsideProtectedArea: boolean; // Legacy but matching previous logic

  @Column({ name: 'is_verified', default: false })
  isVerified: boolean;

  @OneToMany(() => Media, (media) => media.sighting)
  media: Media[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
