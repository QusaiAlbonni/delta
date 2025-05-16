import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1747404938877 implements MigrationInterface {
    name = 'Migration1747404938877'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "tokens" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "token" character varying NOT NULL, "type" character varying NOT NULL DEFAULT 'opaque', "expiresAt" TIMESTAMP, "revoked" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_6a8ca5961656d13c16c04079dd3" UNIQUE ("token"), CONSTRAINT "PK_3001e89ada36263dabf1fb6210a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_token_user_id" ON "tokens" ("user_id") `);
        await queryRunner.query(`CREATE TABLE "legal_documents" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "image" character varying, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_846b11262368906ded5d26ac271" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_doc_user_id" ON "legal_documents" ("user_id") `);
        await queryRunner.query(`CREATE TABLE "notifications" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "type" character varying(50), "title" character varying(255) NOT NULL, "body" text, "is_read" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "data" jsonb, CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_notification_user_id" ON "notifications" ("user_id") `);
        await queryRunner.query(`CREATE TABLE "ads" ("id" SERIAL NOT NULL, "title" character varying(250) NOT NULL, "ad_image" character varying NOT NULL, "start_date" TIMESTAMP WITH TIME ZONE NOT NULL, "end_date" TIMESTAMP WITH TIME ZONE NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_a7af7d1998037a97076f758fc23" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_ad_start_date_end_date" ON "ads" ("start_date", "end_date") `);
        await queryRunner.query(`CREATE TABLE "course_access_keys" ("id" SERIAL NOT NULL, "key" uuid NOT NULL DEFAULT gen_random_uuid(), "course_id" integer NOT NULL, "owner_id" integer, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_632876d1eb2f1b2330082de23e2" UNIQUE ("key"), CONSTRAINT "PK_e51b1f267c64293a19fdfe800c8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_course_access_keys_owner_id" ON "course_access_keys" ("owner_id") `);
        await queryRunner.query(`CREATE INDEX "idx_course_access_keys_course_id" ON "course_access_keys" ("course_id") `);
        await queryRunner.query(`CREATE TYPE "public"."course_videos_visibility_enum" AS ENUM('private', 'public')`);
        await queryRunner.query(`CREATE TABLE "course_videos" ("id" SERIAL NOT NULL, "title" character varying(50) NOT NULL, "key" character varying NOT NULL, "length" integer NOT NULL, "visibility" "public"."course_videos_visibility_enum" NOT NULL DEFAULT 'private', "course_id" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_5e6b5d5c573662ae4b15594799b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_course_videos_course_id" ON "course_videos" ("course_id") `);
        await queryRunner.query(`CREATE TYPE "public"."course_files_visibility_enum" AS ENUM('private', 'public')`);
        await queryRunner.query(`CREATE TABLE "course_files" ("id" SERIAL NOT NULL, "title" character varying(50) NOT NULL, "key" character varying NOT NULL, "visibility" "public"."course_files_visibility_enum" NOT NULL DEFAULT 'private', "page_num" integer NOT NULL, "course_id" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_02469a924e4faa436554092e4f1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_course_files" ON "course_files" ("course_id") `);
        await queryRunner.query(`CREATE TABLE "courses" ("id" SERIAL NOT NULL, "title" character varying(50) NOT NULL, "description" character varying(2048), "subject_id" integer NOT NULL, "teacher_id" integer NOT NULL, "image" character varying(512), "price" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_3f70a487cc718ad8eda4e6d58c9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_courses_teacher_id" ON "courses" ("teacher_id") `);
        await queryRunner.query(`CREATE INDEX "idx_courses_subject_id" ON "courses" ("subject_id") `);
        await queryRunner.query(`CREATE INDEX "idx_courses_title_description" ON "courses" ("title", "description") `);
        await queryRunner.query(`CREATE TABLE "subject" ("id" SERIAL NOT NULL, "title" character varying(50) NOT NULL, "field_id" integer NOT NULL, "image" character varying NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_d010de666d1d79e56ef6fb3e011" UNIQUE ("title", "field_id"), CONSTRAINT "PK_12eee115462e38d62e5455fc054" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "fields" ("id" SERIAL NOT NULL, "title" character varying(50) NOT NULL, "image" character varying NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_c438694d6391468fc902d342c13" UNIQUE ("title"), CONSTRAINT "PK_ee7a215c6cd77a59e2cb3b59d41" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_field_created_at" ON "fields" ("created_at") `);
        await queryRunner.query(`CREATE TYPE "public"."fcm_devices_type_enum" AS ENUM('ios', 'android', 'web')`);
        await queryRunner.query(`CREATE TABLE "fcm_devices" ("id" SERIAL NOT NULL, "type" "public"."fcm_devices_type_enum" NOT NULL DEFAULT 'android', "registration_id" character varying(255) NOT NULL, "active" boolean NOT NULL DEFAULT true, "user_id" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_a8f353bf8b3b73bfc7a109b6230" UNIQUE ("registration_id"), CONSTRAINT "PK_df89260289da56ca1ba815c3446" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_fcm_device_user" ON "fcm_devices" ("user_id") `);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('admin', 'user', 'teacher')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "name" character varying(255), "phone" character varying(25) NOT NULL, "password" character varying(255), "is_active" boolean NOT NULL DEFAULT true, "is_verified" boolean NOT NULL DEFAULT true, "role" "public"."users_role_enum" NOT NULL DEFAULT 'user', "profile_picture" character varying, "country" character varying, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_a000cca60bcf04454e727699490" UNIQUE ("phone"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_a000cca60bcf04454e72769949" ON "users" ("phone") `);
        await queryRunner.query(`ALTER TABLE "tokens" ADD CONSTRAINT "FK_8769073e38c365f315426554ca5" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "legal_documents" ADD CONSTRAINT "FK_828b6afcaf15bfe6078c637f0af" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "notifications" ADD CONSTRAINT "FK_9a8a82462cab47c73d25f49261f" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "course_access_keys" ADD CONSTRAINT "FK_b4b7e402dcbdc2216711073b250" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "course_access_keys" ADD CONSTRAINT "FK_a7f769e69fdd46e173339ebdea3" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "course_videos" ADD CONSTRAINT "FK_bc3d049df4355ff41b4075597a1" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "course_files" ADD CONSTRAINT "FK_5e5cd49d12104846584310b2d05" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "courses" ADD CONSTRAINT "FK_05f921ecf5310e1204a95d824a9" FOREIGN KEY ("subject_id") REFERENCES "subject"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "courses" ADD CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12" FOREIGN KEY ("teacher_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "subject" ADD CONSTRAINT "FK_971215134868dc9a2f5b7f64388" FOREIGN KEY ("field_id") REFERENCES "fields"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "fcm_devices" ADD CONSTRAINT "FK_cee8e59b0b919e0f0fea8a8e894" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`CREATE VIEW "course_view" AS SELECT "c"."id" AS "id", "c"."title" AS "title", "c"."description" AS "description", "c"."image" AS "image", "c"."price" AS "price", "c"."subject_id" AS "subjectId", "c"."teacher_id" AS "teacherId", "c"."created_at" AS "createdAt", "c"."updated_at" AS "updatedAt", (SELECT COALESCE(CAST(SUM(DISTINCT "cv"."length") AS INTEGER), 0) AS "totalPlayTime" FROM "course_videos" "cv" WHERE "cv"."course_id" = "c"."id") AS "totalPlayTime", CAST(COUNT(DISTINCT "cv"."id") AS INTEGER) AS "numOfVideos", CAST(COUNT(DISTINCT "cf"."id") AS INTEGER) AS "numOfFiles" FROM "courses" "c" LEFT JOIN "course_videos" "cv" ON "cv"."course_id" = "c"."id"  LEFT JOIN "course_files" "cf" ON "cf"."course_id" = "c"."id" GROUP BY "c"."id", "c"."title", "c"."description", "c"."subject_id", "c"."teacher_id", "c"."image", "c"."price", "c"."created_at", "c"."updated_at"`);
        await queryRunner.query(`INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (DEFAULT, $1, DEFAULT, $2, $3, $4)`, ["public","VIEW","course_view","SELECT \"c\".\"id\" AS \"id\", \"c\".\"title\" AS \"title\", \"c\".\"description\" AS \"description\", \"c\".\"image\" AS \"image\", \"c\".\"price\" AS \"price\", \"c\".\"subject_id\" AS \"subjectId\", \"c\".\"teacher_id\" AS \"teacherId\", \"c\".\"created_at\" AS \"createdAt\", \"c\".\"updated_at\" AS \"updatedAt\", (SELECT COALESCE(CAST(SUM(DISTINCT \"cv\".\"length\") AS INTEGER), 0) AS \"totalPlayTime\" FROM \"course_videos\" \"cv\" WHERE \"cv\".\"course_id\" = \"c\".\"id\") AS \"totalPlayTime\", CAST(COUNT(DISTINCT \"cv\".\"id\") AS INTEGER) AS \"numOfVideos\", CAST(COUNT(DISTINCT \"cf\".\"id\") AS INTEGER) AS \"numOfFiles\" FROM \"courses\" \"c\" LEFT JOIN \"course_videos\" \"cv\" ON \"cv\".\"course_id\" = \"c\".\"id\"  LEFT JOIN \"course_files\" \"cf\" ON \"cf\".\"course_id\" = \"c\".\"id\" GROUP BY \"c\".\"id\", \"c\".\"title\", \"c\".\"description\", \"c\".\"subject_id\", \"c\".\"teacher_id\", \"c\".\"image\", \"c\".\"price\", \"c\".\"created_at\", \"c\".\"updated_at\""]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM "typeorm_metadata" WHERE "type" = $1 AND "name" = $2 AND "schema" = $3`, ["VIEW","course_view","public"]);
        await queryRunner.query(`DROP VIEW "course_view"`);
        await queryRunner.query(`ALTER TABLE "fcm_devices" DROP CONSTRAINT "FK_cee8e59b0b919e0f0fea8a8e894"`);
        await queryRunner.query(`ALTER TABLE "subject" DROP CONSTRAINT "FK_971215134868dc9a2f5b7f64388"`);
        await queryRunner.query(`ALTER TABLE "courses" DROP CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12"`);
        await queryRunner.query(`ALTER TABLE "courses" DROP CONSTRAINT "FK_05f921ecf5310e1204a95d824a9"`);
        await queryRunner.query(`ALTER TABLE "course_files" DROP CONSTRAINT "FK_5e5cd49d12104846584310b2d05"`);
        await queryRunner.query(`ALTER TABLE "course_videos" DROP CONSTRAINT "FK_bc3d049df4355ff41b4075597a1"`);
        await queryRunner.query(`ALTER TABLE "course_access_keys" DROP CONSTRAINT "FK_a7f769e69fdd46e173339ebdea3"`);
        await queryRunner.query(`ALTER TABLE "course_access_keys" DROP CONSTRAINT "FK_b4b7e402dcbdc2216711073b250"`);
        await queryRunner.query(`ALTER TABLE "notifications" DROP CONSTRAINT "FK_9a8a82462cab47c73d25f49261f"`);
        await queryRunner.query(`ALTER TABLE "legal_documents" DROP CONSTRAINT "FK_828b6afcaf15bfe6078c637f0af"`);
        await queryRunner.query(`ALTER TABLE "tokens" DROP CONSTRAINT "FK_8769073e38c365f315426554ca5"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a000cca60bcf04454e72769949"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`DROP INDEX "public"."idx_fcm_device_user"`);
        await queryRunner.query(`DROP TABLE "fcm_devices"`);
        await queryRunner.query(`DROP TYPE "public"."fcm_devices_type_enum"`);
        await queryRunner.query(`DROP INDEX "public"."idx_field_created_at"`);
        await queryRunner.query(`DROP TABLE "fields"`);
        await queryRunner.query(`DROP TABLE "subject"`);
        await queryRunner.query(`DROP INDEX "public"."idx_courses_title_description"`);
        await queryRunner.query(`DROP INDEX "public"."idx_courses_subject_id"`);
        await queryRunner.query(`DROP INDEX "public"."idx_courses_teacher_id"`);
        await queryRunner.query(`DROP TABLE "courses"`);
        await queryRunner.query(`DROP INDEX "public"."idx_course_files"`);
        await queryRunner.query(`DROP TABLE "course_files"`);
        await queryRunner.query(`DROP TYPE "public"."course_files_visibility_enum"`);
        await queryRunner.query(`DROP INDEX "public"."idx_course_videos_course_id"`);
        await queryRunner.query(`DROP TABLE "course_videos"`);
        await queryRunner.query(`DROP TYPE "public"."course_videos_visibility_enum"`);
        await queryRunner.query(`DROP INDEX "public"."idx_course_access_keys_course_id"`);
        await queryRunner.query(`DROP INDEX "public"."idx_course_access_keys_owner_id"`);
        await queryRunner.query(`DROP TABLE "course_access_keys"`);
        await queryRunner.query(`DROP INDEX "public"."idx_ad_start_date_end_date"`);
        await queryRunner.query(`DROP TABLE "ads"`);
        await queryRunner.query(`DROP INDEX "public"."idx_notification_user_id"`);
        await queryRunner.query(`DROP TABLE "notifications"`);
        await queryRunner.query(`DROP INDEX "public"."idx_doc_user_id"`);
        await queryRunner.query(`DROP TABLE "legal_documents"`);
        await queryRunner.query(`DROP INDEX "public"."idx_token_user_id"`);
        await queryRunner.query(`DROP TABLE "tokens"`);
    }

}
