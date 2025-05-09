import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Course } from './course.entity';

@Entity('videos')
export class CourseVideo extends BaseEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'key', type: 'varchar' })
  key: string;

  @Column({ name: 'length', type: 'int' })
  length: number;

  @ManyToOne(() => Course, (course) => course.videos)
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @Column({ name: 'course_id' })
  courseId: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
