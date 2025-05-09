import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Subject } from '@/database/entities';
import { EntityNotFoundError, FindOptionsWhere, Not, Repository } from 'typeorm';
import { StoredFile } from '@/storage/types/file';
import { FieldService } from '@/field/field.service';
import { plainToInstance } from 'class-transformer';
import { SubjectResponseDto } from './dto/response.dto';
import { SubjectQueryDto } from './dto/query.dto';
import { mergeDefined } from '@/common/utils';

@Injectable()
export class SubjectService {
  constructor(
    @InjectRepository(Subject)
    private readonly subjectRepo: Repository<Subject>,
    private readonly fieldService: FieldService,
  ) {}

  async existsBy(
    options: FindOptionsWhere<Subject> | FindOptionsWhere<Subject>[],
  ) {
    return await this.subjectRepo.existsBy(options);
  }

  async throwIfExists(fieldId: number, title: string, excluded?: number) {
    const options: FindOptionsWhere<Subject> = { fieldId, title };
    if (excluded)
      options.id = Not(excluded);
    const exists = await this.existsBy(options);
    if (exists) {
      throw new BadRequestException(
        'A Subject Already exists with that title in this Field',
      );
    }
  }

  async findByIdOrThrow(id: number) {
    try{
      const result = await this.subjectRepo.findOneByOrFail({id})
      return result;
    }
    catch(error){
      if (error instanceof EntityNotFoundError)
        throw new NotFoundException('Subject does not exist.');
      throw error
    }
  }

  serialize(entity: Subject | Subject[]) {
    return plainToInstance(SubjectResponseDto, entity);
  }

  async create(createSubjectDto: CreateSubjectDto, image: StoredFile | null) {
    if (!image || !image.storageKey)
      throw new BadRequestException('Image field should not be empty');

    await this.fieldService.findByIdOrThrow(
      createSubjectDto.fieldId,
    );
    await this.throwIfExists(createSubjectDto.fieldId, createSubjectDto.title);

    const data = await this.subjectRepo.create({
      ...createSubjectDto,
      image: image.storageKey,
    });
    const subject = await this.subjectRepo.save(data);
    return this.serialize(subject);
  }

  async findAll(query: SubjectQueryDto) {
    const qb = this.subjectRepo.createQueryBuilder('subject');
    if (query.fieldId)
      qb.andWhere('subject.fieldId = :fieldId', { fieldId: query.fieldId });

    const subjects = await qb.getMany();

    return this.serialize(subjects);
  }

  async findOne(id: number) {
    const sub = await this.findByIdOrThrow(id);
    return this.serialize(sub);
  }

  async update(id: number, updateSubjectDto: UpdateSubjectDto, image: StoredFile | null) {
    if (!updateSubjectDto.title && !updateSubjectDto.fieldId && (!image || !image.storageKey))
      throw new BadRequestException('An Empty Payload is not allowed');

    let sub = await this.findByIdOrThrow(id);

    if (updateSubjectDto.fieldId)
      await this.fieldService.findByIdOrThrow(updateSubjectDto.fieldId);    
    
    sub = mergeDefined(sub, updateSubjectDto);

    if (updateSubjectDto.fieldId || updateSubjectDto.title){
      await this.throwIfExists(sub.fieldId, sub.title, sub.id);
    }
    if (image && image.storageKey)
      sub.image = image.storageKey;
    
    const updatedSub = await this.subjectRepo.save(sub);
    return this.serialize(updatedSub);
  }

  async remove(id: number) {
    const instance = await this.findByIdOrThrow(id);
    await this.subjectRepo.remove(instance);
  }
}
