import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1748760728730 implements MigrationInterface {
    name = 'Migration1748760728730'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_access_keys" DROP CONSTRAINT "FK_a7f769e69fdd46e173339ebdea3"`);
        await queryRunner.query(`ALTER TABLE "course_access_keys" ADD CONSTRAINT "FK_a7f769e69fdd46e173339ebdea3" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "course_access_keys" DROP CONSTRAINT "FK_a7f769e69fdd46e173339ebdea3"`);
        await queryRunner.query(`ALTER TABLE "course_access_keys" ADD CONSTRAINT "FK_a7f769e69fdd46e173339ebdea3" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
