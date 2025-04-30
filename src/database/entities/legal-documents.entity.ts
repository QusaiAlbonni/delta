import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  BaseEntity,
} from 'typeorm';
import { User } from './user.entity';

@Entity('legal_documents')
export class LegalDoc extends BaseEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @Index('idx_doc_user_id', ['user'])
  @ManyToOne(() => User, (user) => user.docs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'image', type: 'varchar', nullable: true })
  image?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
