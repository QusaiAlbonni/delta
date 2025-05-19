import { ViewEntity, ViewColumn, Connection } from 'typeorm';
import { Course } from './course.entity';
import { getCourseView } from '../views/detailed-course';

@ViewEntity({
  name: 'course_view',
  expression: getCourseView
})
export class CourseView {
  @ViewColumn()
  id: number;
  
  @ViewColumn()
  title: string;
  
  @ViewColumn()
  description: string | null;
  
  @ViewColumn()
  subjectId: number;
  
  @ViewColumn()
  teacherId: number;
  
  @ViewColumn()
  image: string | null;
  
  @ViewColumn()
  price: number;
  
  @ViewColumn()
  createdAt: Date;
  
  @ViewColumn()
  updatedAt: Date;

  
  @ViewColumn()
  totalPlayTime: number;
  
  @ViewColumn()
  numOfVideos: number;
  
  @ViewColumn()
  numOfFiles: number;

  @ViewColumn()
  numOfPurchases: number;
}
