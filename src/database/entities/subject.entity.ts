import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Field } from './field.entity';
import { Course } from './course.entity';

@Entity('subject')
@Unique(['title', 'field'])
export class Subject extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'title', type: 'varchar', length: 50 })
  title: string;

  @ManyToOne(() => Field, (field) => field.subjects, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'field_id' })
  field: Field;

  @Column({ name: 'field_id' })
  fieldId: number;

  @Column({ name: 'image', type: 'varchar' })
  image: string;

  @OneToMany(() => Course, (course) => course.subject)
  courses: Course[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
