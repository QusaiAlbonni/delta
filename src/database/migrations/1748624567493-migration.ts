import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1748624567493 implements MigrationInterface {
    name = 'Migration1748624567493'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tokens" ADD "device_id" character varying`);
        await queryRunner.query(`CREATE INDEX "idx_tokens_created_at" ON "tokens" ("created_at") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."idx_tokens_created_at"`);
        await queryRunner.query(`ALTER TABLE "tokens" DROP COLUMN "device_id"`);
    }

}
