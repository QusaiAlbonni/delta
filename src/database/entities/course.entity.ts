import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Subject } from './subject.entity';
import { User } from './user.entity';
import { CourseAccessKey } from './course-view-keys.entity';
import { CourseVideo } from './course-video.entity';
import { CourseFile } from './course-files.entity';

@Index('idx_courses_title_description', ['title', 'description'])
@Index('idx_courses_subject_id', ['subjectId'])
@Index('idx_courses_teacher_id', ['teacherId'])
@Entity('courses')
export class Course extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'title', type: 'varchar', length: 255 })
  title: string;

  @Column({
    name: 'description',
    type: 'varchar',
    length: 2048,
    nullable: true,
  })
  description: string | null;

  @ManyToOne(() => Subject, (subject) => subject.courses, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subject_id' })
  subject: Subject;

  @Column({ name: 'subject_id' })
  subjectId: number;

  @ManyToOne(() => User, (teacher) => teacher.courses)
  @JoinColumn({ name: 'teacher_id' })
  teacher: User;

  @Column({ name: 'teacher_id' })
  teacherId: number;

  @Column({ name: 'image', type: 'varchar', length: 512, nullable: true })
  image: string | null;

  @Column({ name: 'price', type: 'int' })
  price: number;

  @OneToMany(() => CourseAccessKey, (key) => key.course)
  keys: CourseAccessKey[];

  @OneToMany(() => CourseVideo, (video) => video.course)
  videos: CourseVideo[];

  @OneToMany(() => CourseFile, (file) => file.course)
  files: CourseFile[];

  canAccess: boolean = true;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
