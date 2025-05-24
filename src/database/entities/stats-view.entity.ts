import { ViewEntity, ViewColumn } from 'typeorm';
import { getStatisticsView } from '../views/statistics.view';

@ViewEntity({
  name: 'stats_view',
  expression: getStatisticsView()
})
export class StatsView {
  @ViewColumn({ name: 'total_fields' })
  totalFields: string;

  @ViewColumn({ name: 'fields_this_month' })
  fieldsThisMonth: string;

  @ViewColumn({ name: 'total_subjects' })
  totalSubjects: string;

  @ViewColumn({ name: 'subjects_this_month' })
  subjectsThisMonth: string;

  @ViewColumn({ name: 'total_courses' })
  totalCourses: string;

  @ViewColumn({ name: 'courses_this_month' })
  coursesThisMonth: string;

  @ViewColumn({ name: 'total_teachers' })
  totalTeachers: string;

  @ViewColumn({ name: 'teachers_this_month' })
  teachersThisMonth: string;
}
