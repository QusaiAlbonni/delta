import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1748050108338 implements MigrationInterface {
    name = 'Migration1748050108338'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE VIEW "stats_view" AS 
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
  `);
        await queryRunner.query(`INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (DEFAULT, $1, DEFAULT, $2, $3, $4)`, ["public","VIEW","stats_view","SELECT\n      -- Fields\n      (SELECT COUNT(*) FROM fields) AS total_fields,\n      (SELECT COUNT(*) FROM fields WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS fields_this_month,\n\n      -- Subjects\n      (SELECT COUNT(*) FROM subject) AS total_subjects,\n      (SELECT COUNT(*) FROM subject WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS subjects_this_month,\n\n      -- Courses\n      (SELECT COUNT(*) FROM courses) AS total_courses,\n      (SELECT COUNT(*) FROM courses WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS courses_this_month,\n\n      -- Teachers\n      (SELECT COUNT(*) FROM users WHERE role = 'teacher') AS total_teachers,\n      (SELECT COUNT(*) FROM users WHERE role = 'teacher' AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS teachers_this_month"]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM "typeorm_metadata" WHERE "type" = $1 AND "name" = $2 AND "schema" = $3`, ["VIEW","stats_view","public"]);
        await queryRunner.query(`DROP VIEW "stats_view"`);
    }

}
