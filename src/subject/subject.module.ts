import { Module } from '@nestjs/common';
import { SubjectService } from './subject.service';
import { SubjectController } from './subject.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subject } from '@/database/entities';
import { FieldModule } from '@/field/field.module';

@Module({
  imports:[TypeOrmModule.forFeature([Subject]), FieldModule],
  exports: [SubjectService],
  controllers: [SubjectController],
  providers: [SubjectService],
})
export class SubjectModule {}
