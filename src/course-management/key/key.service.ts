import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateKeyDto } from './dto/create-key.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Course, CourseAccessKey, User } from '@/database/entities';
import {
  OptimisticLockVersionMismatchError,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { CourseService } from '../course/course.service';
import { plainToInstance } from 'class-transformer';
import {
  CourseAccessKeyResponseDto,
  PaginatedCourseAccessKeyResponseDto,
} from './dto/response.dto';
import { AccessKeyQueryDto } from './dto/query.dto';
import {
  paginate,
  Pagination,
  PaginationTypeEnum,
} from 'nestjs-typeorm-paginate';
import { findByPkOrThrow } from '@/database/utils/find-or-throw';
import { UUID } from 'crypto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { InternalServerError } from '@aws-sdk/client-rekognition';

@Injectable()
export class CourseKeyService {
  constructor(
    @InjectRepository(CourseAccessKey)
    private readonly keyRepo: Repository<CourseAccessKey>,
    private readonly courseService: CourseService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}

  serialize(instance: Partial<CourseAccessKey> | Partial<CourseAccessKey>[]) {
    return plainToInstance(CourseAccessKeyResponseDto, instance);
  }
  serializePaginated(instance: Pagination<Partial<CourseAccessKey>>) {
    return plainToInstance(PaginatedCourseAccessKeyResponseDto, instance);
  }

  canCreate(course: Course, user: User) {
    if (user.isAdminUser) return true;
    if (user.isCustomerUser) return false;

    return course.teacherId === user.id;
  }

  private createKeysObjs(count: number, courseId: number) {
    const items: Partial<CourseAccessKey>[] = Array.from(
      { length: count },
      () => ({
        courseId,
      }),
    );
    return items;
  }

  async findByIdOrThrow(id: number) {
    return await findByPkOrThrow(this.keyRepo, { id });
  }

  async findByKeyOrThrow(key: UUID) {
    return await findByPkOrThrow(this.keyRepo, { key }, 'Invalid Key.');
  }

  async create(createKeyDto: CreateKeyDto, courseId: number, user: User) {
    const course = await this.courseService.findByIdOrThrow(courseId);
    if (!this.canCreate(course, user))
      throw new ForbiddenException('You cannot perform this action');

    const keys = this.createKeysObjs(createKeyDto.amount, courseId);
    const results = await this.keyRepo.insert(keys);

    const entities = this.keyRepo.create(results.generatedMaps);

    return this.serialize(entities);
  }

  async redeem(user: User, key: UUID, courseId: number) {
    const entity = await this.findByKeyOrThrow(key);

    if (courseId !== entity.courseId)
      throw new NotFoundException();

    if (entity.ownerId !== null)
      throw new ConflictException('Key is already redeemed');

    entity.ownerId = user.id;
    const saved = await this.keyRepo.save(entity);
    this.logger.info(
      `User with id ${user.id} redeemed a key for course ${entity.courseId}`,
      { userPhone: user.phone, key },
    );
    return this.serialize(saved);
  }

  async findAll(
    query: AccessKeyQueryDto,
    user: User,
    route: string,
    courseId: number,
  ) {
    const qb = this.buildQB(query);
    qb.andWhere('key.course_id = :courseId', { courseId });
    this.filterByPermission(qb, user);
    const pagination = await paginate<CourseAccessKey>(qb, {
      limit: query.limit,
      page: query.page,
      route,
      paginationType: PaginationTypeEnum.TAKE_AND_SKIP,
    });

    return this.serializePaginated(pagination);
  }

  findOne(id: number) {
    throw new Error();
  }

  async remove(id: number, courseId: number, remover: User) {
    if (remover.isAdminUser) {
      const key = await this.keyRepo.findOneBy({ id, courseId });
      if (!key) throw new NotFoundException('Key not found.');
      await this.keyRepo.remove(key);
      return;
    }
    await this.keyRepo.manager.transaction(async (manager) => {
      const key = await manager.findOne(CourseAccessKey, {
        where: { id, courseId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!key) throw new NotFoundException('Key not found.');

      const course = await manager.findOneBy(Course, { id: key.courseId });

      if (!course) throw new InternalServerErrorException();

      if (course.teacherId !== remover.id || key.used)
        throw new ForbiddenException();
      await manager.remove(key);
      return;
    });
  }

  private buildQB(query: AccessKeyQueryDto) {
    const qb = this.keyRepo.createQueryBuilder('key');
    qb.leftJoin('key.course', 'course');
    if (query.used !== null) {
      if (query.used) qb.andWhere('key.ownerId IS NOT NULL');
      else qb.andWhere('key.ownerId IS NULL');
    }
    qb.orderBy('key.id', 'DESC');
    return qb;
  }

  private filterByPermission(
    qb: SelectQueryBuilder<CourseAccessKey>,
    user: User,
  ) {
    if (user.isAdminUser) return qb;
    if (user.isTeacherUser)
      return qb.andWhere('course.teacherId = :teacherId', {
        teacherId: user.id,
      });
    return qb.andWhere('key.ownerId = :studentId', { studentId: user.id });
  }
}
