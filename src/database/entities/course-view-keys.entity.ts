import { UUID } from 'crypto';
import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Course } from './course.entity';
import { User } from './user.entity';

@Index('idx_course_access_keys_course_id', ['courseId'])
@Index('idx_course_access_keys_owner_id', ['ownerId'])
@Entity('course_access_keys')
export class CourseAccessKey extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    name: 'key',
    type: 'uuid',
    unique: true,
    default: () => 'gen_random_uuid()',
  })
  key: UUID;

  @ManyToOne(() => Course, (course) => course.keys, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @Column({ name: 'course_id' })
  courseId: number;

  @ManyToOne(() => User, (owner) => owner.keys, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'owner_id' })
  owner: User | null;

  @Column({ name: 'owner_id', nullable: true, default: null })
  ownerId: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  get used() : boolean {
    return !!this.ownerId;
  }
}
