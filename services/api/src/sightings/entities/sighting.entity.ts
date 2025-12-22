import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Species } from '../../species/entities/species.entity';
import { ProtectedArea } from '../../places/entities/protected-area.entity';
import { ProtectedAreaGate } from '../../places/entities/protected-area-gate.entity';

@Entity('sightings')
export class Sighting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: User;

  @ManyToOne(() => Species)
  species: Species;

  @Column({ default: 1 })
  count: number;

  @Column({ type: 'simple-array', nullable: true })
  behaviorTags: string[];

  @Column({ type: 'timestamp' })
  observedAt: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({
    type: 'geometry',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  location: any; // Raw GPS captured automatically

  @Column({ default: false })
  isInsideProtectedArea: boolean;

  @ManyToOne(() => ProtectedArea, { nullable: true })
  protectedArea: ProtectedArea;

  @ManyToOne(() => ProtectedAreaGate, { nullable: true })
  protectedAreaGate: ProtectedAreaGate;

  @Column({ nullable: true })
  safariSession: string; // morning | evening

  @Column({ default: false })
  isVerified: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
