import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateFieldDto } from './dto/create-field.dto';
import { UpdateFieldDto } from './dto/update-field.dto';
import { EntityNotFoundError, Repository } from 'typeorm';
import { Field } from '@/database/entities/field.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { StoredFile } from '@/storage/types/file';
import { plainToClass, plainToInstance } from 'class-transformer';
import { FieldResponseDto } from './dto/response.dto';

@Injectable()
export class FieldService {
  constructor(
    @InjectRepository(Field)
    private readonly fieldRepository: Repository<Field>,
  ) {}

  serialize(field: Field | Field[]) {
    return plainToInstance(FieldResponseDto, field);
  }

  async findByTitle(title: string) {
    return await this.fieldRepository.findOneBy({ title });
  }

  async findByIdOrThrow(id: number) {
    try {
      const field = await this.fieldRepository.findOneByOrFail({ id });
      return field;
    } catch (error) {
      if (error instanceof EntityNotFoundError)
        throw new NotFoundException('Field Not Found.');
      throw error;
    }
  }

  async exists(title: string) {
    const existing = await this.findByTitle(title);
    return !!existing;
  }

  async throwIfExists(title: string) {
    const exist = await this.exists(title);
    if (exist)
      throw new BadRequestException('A Field Already exists with that title');
  }

  async create(createFieldDto: CreateFieldDto, image: StoredFile | null) {
    if (!image || !image.storageKey)
      throw new BadRequestException('Image field should not be empty');
    await this.throwIfExists(createFieldDto.title);
    const data = await this.fieldRepository.create({
      ...createFieldDto,
      image: image.storageKey,
    });
    const field = await this.fieldRepository.save(data);
    return this.serialize(field);
  }

  async findAll() {
    const fields = await this.fieldRepository.find({
      order: { createdAt: 'DESC' },
    });
    return this.serialize(fields);
  }

  async findOne(id: number) {
    const field = await this.findByIdOrThrow(id);
    return this.serialize(field);
  }

  async update(
    id: number,
    updateFieldDto: UpdateFieldDto,
    image: StoredFile | null,
  ) {
    if ((!image || !image.storageKey) && !updateFieldDto.title)
      throw new BadRequestException('an Empty payload is not allowed.');
    const field = await this.findByIdOrThrow(id);
    if (image && image.storageKey) field.image = image.storageKey;
    if (updateFieldDto.title) {
      await this.throwIfExists(updateFieldDto.title);
      field.title = updateFieldDto.title;
    }
    const updated = await this.fieldRepository.save(field);
    return updated;
  }

  async remove(id: number) {
    const field = await this.findByIdOrThrow(id);
    await this.fieldRepository.remove(field);
  }
}
