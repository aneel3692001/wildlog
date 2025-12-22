import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('species')
export class Species {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  scientificName: string;

  @Column()
  commonName: string;

  @Column({ nullable: true })
  localName: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: false })
  isSensitive: boolean; // For masking locations even outside parks

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
