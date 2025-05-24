export function getStatisticsView() {
  return `
    SELECT
      -- Fields
      (SELECT COUNT(*) FROM fields) AS total_fields,
      (SELECT COUNT(*) FROM fields WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS fields_this_month,

      -- Subjects
      (SELECT COUNT(*) FROM subject) AS total_subjects,
      (SELECT COUNT(*) FROM subject WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS subjects_this_month,

      -- Courses
      (SELECT COUNT(*) FROM courses) AS total_courses,
      (SELECT COUNT(*) FROM courses WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS courses_this_month,

      -- Teachers
      (SELECT COUNT(*) FROM users WHERE role = 'teacher') AS total_teachers,
      (SELECT COUNT(*) FROM users WHERE role = 'teacher' AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS teachers_this_month
  `
}
