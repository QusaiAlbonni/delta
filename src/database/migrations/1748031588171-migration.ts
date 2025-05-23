import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1748031588171 implements MigrationInterface {
    name = 'Migration1748031588171'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_videos" DROP COLUMN "title"`);
        await queryRunner.query(`ALTER TABLE "course_videos" ADD "title" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "course_files" DROP COLUMN "title"`);
        await queryRunner.query(`ALTER TABLE "course_files" ADD "title" character varying NOT NULL`);
        await queryRunner.query(`DROP INDEX "public"."idx_courses_title_description"`);
        await queryRunner.query(`DELETE FROM "typeorm_metadata" WHERE "type" = $1 AND "name" = $2 AND "schema" = $3`, ["VIEW","course_view","public"]);
        await queryRunner.query(`DROP VIEW "course_view"`);
        await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "title"`);
        await queryRunner.query(`ALTER TABLE "courses" ADD "title" character varying(255) NOT NULL`);
        await queryRunner.query(`CREATE VIEW "course_view" AS SELECT "c"."id" AS "id", "c"."title" AS "title", "c"."description" AS "description", "c"."image" AS "image", "c"."price" AS "price", "c"."subject_id" AS "subjectId", "c"."teacher_id" AS "teacherId", "c"."created_at" AS "createdAt", "c"."updated_at" AS "updatedAt", (SELECT COALESCE(CAST(SUM(DISTINCT "cv"."length") AS INTEGER), 0) AS "totalPlayTime" FROM "course_videos" "cv" WHERE "cv"."course_id" = "c"."id") AS "totalPlayTime", CAST(COUNT(DISTINCT "cv"."id") AS INTEGER) AS "numOfVideos", CAST(COUNT(DISTINCT "cf"."id") AS INTEGER) AS "numOfFiles", CAST(COUNT(DISTINCT "ck"."id") AS INTEGER) AS "numOfPurchases" FROM "courses" "c" LEFT JOIN "course_videos" "cv" ON "cv"."course_id" = "c"."id"  LEFT JOIN "course_files" "cf" ON "cf"."course_id" = "c"."id"  LEFT JOIN "course_access_keys" "ck" ON "ck"."course_id" = "c"."id" GROUP BY "c"."id", "c"."title", "c"."description", "c"."subject_id", "c"."teacher_id", "c"."image", "c"."price", "c"."created_at", "c"."updated_at"`);
        await queryRunner.query(`INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (DEFAULT, $1, DEFAULT, $2, $3, $4)`, ["public","VIEW","course_view","SELECT \"c\".\"id\" AS \"id\", \"c\".\"title\" AS \"title\", \"c\".\"description\" AS \"description\", \"c\".\"image\" AS \"image\", \"c\".\"price\" AS \"price\", \"c\".\"subject_id\" AS \"subjectId\", \"c\".\"teacher_id\" AS \"teacherId\", \"c\".\"created_at\" AS \"createdAt\", \"c\".\"updated_at\" AS \"updatedAt\", (SELECT COALESCE(CAST(SUM(DISTINCT \"cv\".\"length\") AS INTEGER), 0) AS \"totalPlayTime\" FROM \"course_videos\" \"cv\" WHERE \"cv\".\"course_id\" = \"c\".\"id\") AS \"totalPlayTime\", CAST(COUNT(DISTINCT \"cv\".\"id\") AS INTEGER) AS \"numOfVideos\", CAST(COUNT(DISTINCT \"cf\".\"id\") AS INTEGER) AS \"numOfFiles\", CAST(COUNT(DISTINCT \"ck\".\"id\") AS INTEGER) AS \"numOfPurchases\" FROM \"courses\" \"c\" LEFT JOIN \"course_videos\" \"cv\" ON \"cv\".\"course_id\" = \"c\".\"id\"  LEFT JOIN \"course_files\" \"cf\" ON \"cf\".\"course_id\" = \"c\".\"id\"  LEFT JOIN \"course_access_keys\" \"ck\" ON \"ck\".\"course_id\" = \"c\".\"id\" GROUP BY \"c\".\"id\", \"c\".\"title\", \"c\".\"description\", \"c\".\"subject_id\", \"c\".\"teacher_id\", \"c\".\"image\", \"c\".\"price\", \"c\".\"created_at\", \"c\".\"updated_at\""]);
        await queryRunner.query(`CREATE INDEX "idx_courses_title_description" ON "courses" ("title", "description") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."idx_courses_title_description"`);
        await queryRunner.query(`DELETE FROM "typeorm_metadata" WHERE "type" = $1 AND "name" = $2 AND "schema" = $3`, ["VIEW","course_view","public"]);
        await queryRunner.query(`DROP VIEW "course_view"`);
        await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "title"`);
        await queryRunner.query(`ALTER TABLE "courses" ADD "title" character varying(50) NOT NULL`);
        await queryRunner.query(`CREATE VIEW "course_view" AS SELECT "c"."id" AS "id", "c"."title" AS "title", "c"."description" AS "description", "c"."image" AS "image", "c"."price" AS "price", "c"."subject_id" AS "subjectId", "c"."teacher_id" AS "teacherId", "c"."created_at" AS "createdAt", "c"."updated_at" AS "updatedAt", (SELECT COALESCE(CAST(SUM(DISTINCT "cv"."length") AS INTEGER), 0) AS "totalPlayTime" FROM "course_videos" "cv" WHERE "cv"."course_id" = "c"."id") AS "totalPlayTime", CAST(COUNT(DISTINCT "cv"."id") AS INTEGER) AS "numOfVideos", CAST(COUNT(DISTINCT "cf"."id") AS INTEGER) AS "numOfFiles" FROM "courses" "c" LEFT JOIN "course_videos" "cv" ON "cv"."course_id" = "c"."id"  LEFT JOIN "course_files" "cf" ON "cf"."course_id" = "c"."id" GROUP BY "c"."id", "c"."title", "c"."description", "c"."subject_id", "c"."teacher_id", "c"."image", "c"."price", "c"."created_at", "c"."updated_at"`);
        await queryRunner.query(`INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (DEFAULT, $1, DEFAULT, $2, $3, $4)`, ["public","VIEW","course_view","SELECT \"c\".\"id\" AS \"id\", \"c\".\"title\" AS \"title\", \"c\".\"description\" AS \"description\", \"c\".\"image\" AS \"image\", \"c\".\"price\" AS \"price\", \"c\".\"subject_id\" AS \"subjectId\", \"c\".\"teacher_id\" AS \"teacherId\", \"c\".\"created_at\" AS \"createdAt\", \"c\".\"updated_at\" AS \"updatedAt\", (SELECT COALESCE(CAST(SUM(DISTINCT \"cv\".\"length\") AS INTEGER), 0) AS \"totalPlayTime\" FROM \"course_videos\" \"cv\" WHERE \"cv\".\"course_id\" = \"c\".\"id\") AS \"totalPlayTime\", CAST(COUNT(DISTINCT \"cv\".\"id\") AS INTEGER) AS \"numOfVideos\", CAST(COUNT(DISTINCT \"cf\".\"id\") AS INTEGER) AS \"numOfFiles\" FROM \"courses\" \"c\" LEFT JOIN \"course_videos\" \"cv\" ON \"cv\".\"course_id\" = \"c\".\"id\"  LEFT JOIN \"course_files\" \"cf\" ON \"cf\".\"course_id\" = \"c\".\"id\" GROUP BY \"c\".\"id\", \"c\".\"title\", \"c\".\"description\", \"c\".\"subject_id\", \"c\".\"teacher_id\", \"c\".\"image\", \"c\".\"price\", \"c\".\"created_at\", \"c\".\"updated_at\""]);
        await queryRunner.query(`CREATE INDEX "idx_courses_title_description" ON "courses" ("title", "description") `);
        await queryRunner.query(`ALTER TABLE "course_files" DROP COLUMN "title"`);
        await queryRunner.query(`ALTER TABLE "course_files" ADD "title" character varying(50) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "course_videos" DROP COLUMN "title"`);
        await queryRunner.query(`ALTER TABLE "course_videos" ADD "title" character varying(50) NOT NULL`);
    }

}
