import { Course, CourseAccessKey, CourseView, User } from '@/database/entities';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCourseDto } from './dto/create.dto';
import { SubjectService } from '@/subject/subject.service';
import {
  CourseResponseDto,
  DetailedCourseResponseDto,
  PaginatedCourseResponseDto,
} from './dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { UpdateCourseDto } from './dto/update.dto';
import { findByPkOrThrow } from '@/database/utils/find-or-throw';
import { escapeLike, mergeDefined } from '@/common/utils';
import { CourseQueryDto } from './dto/query.dto';
import { paginate, Pagination } from 'nestjs-typeorm-paginate';
import { filterContentByVisibility, getTotalCourseTime } from './utils';
import { StoredFile } from '@/storage/types/file';

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course) private readonly courseRepo: Repository<Course>,
    @InjectRepository(CourseView)
    private readonly courseViewRepo: Repository<CourseView>,
    @InjectRepository(CourseAccessKey)
    private readonly keyRepo: Repository<CourseAccessKey>,
    private readonly subService: SubjectService,
  ) {}

  serialize(instance: Course, detailed: true): DetailedCourseResponseDto;
  serialize(instance: Course[], detailed: true): DetailedCourseResponseDto[];

  serialize(instance: Course, detailed?: false): CourseResponseDto;
  serialize(instance: Course[], detailed?: false): CourseResponseDto[];

  serialize(
    instance: Course | Course[],
    detailed: boolean = false,
  ):
    | CourseResponseDto
    | CourseResponseDto[]
    | DetailedCourseResponseDto
    | DetailedCourseResponseDto[] {
    const dto = detailed ? DetailedCourseResponseDto : CourseResponseDto;
    return plainToInstance(dto, instance);
  }

  serializePaginated<T extends Course | CourseView>(paginated: Pagination<T>) {
    return plainToInstance(PaginatedCourseResponseDto, paginated);
  }

  async findByIdOrThrow(id: number) {
    return await findByPkOrThrow(this.courseRepo, { id }, 'Course Not Found.');
  }

  async create(
    teacher: User,
    createCourseDto: CreateCourseDto,
    image: StoredFile | null,
  ) {
    const subject = await this.subService.findByIdOrThrow(
      createCourseDto.subjectId,
    );
    let imageKey: string | null = null;
    if (image && image.storageKey) imageKey = image.storageKey;

    const createData = this.courseRepo.create({
      ...createCourseDto,
      teacher,
      subject,
      image: imageKey,
    });

    const saved = await this.courseRepo.save(createData);
    const serialized = this.serialize(saved);

    return serialized;
  }

  canUpdate(user: User, course: Course) {
    return course.teacherId === user.id;
  }

  canDelete(user: User, course: Course) {
    if (user.isAdminUser) return true;
    return course.teacherId === user.id;
  }

  async update(
    id: number,
    teacher: User,
    updateCourseDto: UpdateCourseDto,
    image: StoredFile | null,
  ) {
    let course = await this.findByIdOrThrow(id);
    console.log(updateCourseDto);
    if (!this.canUpdate(teacher, course)) throw new ForbiddenException();

    if (
      updateCourseDto.subjectId &&
      course.subjectId !== updateCourseDto.subjectId
    ) {
      const sub = await this.subService.findByIdOrThrow(
        updateCourseDto.subjectId,
      );
      course.subjectId = sub.id;
    }

    if (image && image.storageKey) {
      course.image = image.storageKey;
    }

    course = mergeDefined(course, updateCourseDto);

    const saved = await this.courseRepo.save(course);

    return this.serialize(saved);
  }

  async findAll(query: CourseQueryDto, route: string, user?: User | null) {
    const qb = this.buildQB(query);
    if (user && user.isTeacherUser)
      qb.andWhere('course.teacherId = :teacherId', { teacherId: user.id });

    const paginationOptions = {
      limit: query.limit,
      page: query.page,
      route,
    };

    const paginated = await paginate(qb, paginationOptions);

    const serialized = this.serializePaginated(paginated);
    return serialized;
  }

  async findAllMine(query: CourseQueryDto, route: string, user: User) {
    const qb = this.buildQB(query);
    qb.leftJoin('course_access_keys', 'key', 'key.courseId = course.id');

    qb.andWhere('key.owner_id = :userId', { userId: user.id });

    const paginationOptions = {
      limit: query.limit,
      page: query.page,
      route,
    };

    const paginated = await paginate(qb, paginationOptions);

    const serialized = this.serializePaginated(paginated);
    return serialized;
  }

  buildQB(query: CourseQueryDto) {
    const qb = this.courseViewRepo.createQueryBuilder('course');

    if (query.search) {
      const rawSearch = query.search?.toLowerCase() ?? '';
      const escapedSearch = escapeLike(rawSearch);
      const searchTerm = `%${escapedSearch}%`;

      qb.where(
        `course.title ILIKE :search ESCAPE '\\' OR course.description ILIKE :search ESCAPE '\\'`,
        { search: searchTerm },
      );
    }
    if (query.subjectId) {
      qb.andWhere(`course.subjectId = :subjectId`, {
        subjectId: query.subjectId,
      });
    }
    if (query.teacherId){
      qb.andWhere(`course.teacherId = :teacherId`, {
        teacherId: query.teacherId,
      });
    }
    qb.orderBy('course.id', 'DESC');
    return qb;
  }

  async findOne(id: number, user: User | null) {
    const course = await this.courseRepo.findOne({
      where: { id },
      relations: ['videos', 'files', 'teacher'],
    });
    if (!course) throw new NotFoundException('Course was not found');

    const canView = await this.canUserView(user, course);

    const serialized = this.serialize(course, true);

    if (!canView) filterContentByVisibility(serialized);

    this.hydrateData(serialized);

    return serialized;
  }

  hydrateData(dto: DetailedCourseResponseDto) {
    dto.totalPlayTime = getTotalCourseTime(dto);
    dto.numOfVideos = dto.videos.length;
    dto.numOfFiles = dto.files.length;
  }

  async canUserView(user: User | null, course: Course) {
    if (!user) return false;
    if (user.isAdminUser) return true;
    if (user.id === course.teacherId) return true;
    const keyExists = await this.keyRepo.existsBy({
      courseId: course.id,
      ownerId: user.id,
    });
    return keyExists;
  }

  async remove(id: number) {
    const course = await this.findByIdOrThrow(id);
    await this.courseRepo.remove(course);
  }
}
