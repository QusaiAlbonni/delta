import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { UserCreateDto } from './dto/user-create.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { LegalDoc, Role, User } from '../database/entities';
import { Repository } from 'typeorm';
import { QueryUserDto, UserResponseDto, UserUpdateDto } from './dto';
import { plainToInstance } from 'class-transformer';
import { AuthService } from '../auth/services/auth.service';
import { StoredFile } from '../storage/types/file';
import { IPaginationOptions, paginate } from 'nestjs-typeorm-paginate';
import { PhoneService } from '../phone/phone.service';
import { hydrateRelation } from '../database/utils';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserEvent } from './events/user-events';
import { mergeDefined } from '@/common/utils';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(LegalDoc) private docsRepository: Repository<LegalDoc>,
    @Inject(forwardRef(() => AuthService))
    private authService: AuthService,
    private phoneService: PhoneService,
    private readonly eventEmitter: EventEmitter2,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}

  async getAll(query: QueryUserDto, url: string) {
    const qb = this.buildQB(query);

    let page = query.page ?? 1;
    const limit = query.limit ?? 100;

    if (!page) page = 1;

    const options: IPaginationOptions = { page, limit, route: url };
    const paginatedResult = await paginate<User>(qb, options);

    await hydrateRelation(paginatedResult.items, this.docsRepository, {
      parentKey: 'id',
      foreignKey: 'userId',
      relationProperty: 'docs',
    });

    (paginatedResult.items as UserResponseDto[]) = plainToInstance(
      UserResponseDto,
      paginatedResult.items,
    );
    return paginatedResult;
  }

  getMe(user: User) {
    return plainToInstance(UserResponseDto, user);
  }

  async findById(id: number): Promise<User | null> {
    return this.userRepository.findOne({ where: { id }, relations: ['docs'] });
  }

  async editUser(
    user: User,
    dto: UserUpdateDto,
    profilePicture: StoredFile | undefined,
  ) {
    await this.applyModerationRules(profilePicture);

    if (profilePicture) {
      user.profilePicture = profilePicture.storageKey;
    }
    mergeDefined(user, dto);
    const result = await this.userRepository.save(user);

    this.logger.info({
      message: 'user updated his profile',
      userId: result.id,
    });

    const updatedUser = await this.findById(result.id);
    return plainToInstance(UserResponseDto, updatedUser);
  }

  async findByPhone(phone: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { phone },
      relations: ['docs'],
    });
  }

  async create(
    userDto: UserCreateDto,
    profilePicture?: StoredFile | null,
    isAdmin: boolean = false,
  ) {
    await this.applyModerationRules(profilePicture);

    await this.checkPhoneNumberIsUnique(userDto.phone);

    const isTeacher = userDto.isTeacher;
    const userData = userDto;

    const hash = await this.authService.hashPassword(userDto.password);
    const role = this.determineRole(isTeacher || false, isAdmin);

    if (role === Role.USER && !userDto.deviceId)
      throw new BadRequestException('Device Id is required for customer users');

    const userEntity = this.userRepository.create({
      phone: userData.phone,
      name: userData.name,
      bio: userData.bio,
      password: hash,
      role,
      isVerified: isTeacher ? false : true,
      profilePicture: profilePicture?.storageKey,
    });

    const savedUser = await this.saveAndFetchUser(userEntity);

    this.logger.info({ message: 'Created new User', userId: savedUser.id });

    let expiration: 'default' | undefined | number = undefined;
    if (savedUser.isCustomerUser) expiration = 'default';
    const token = await this.authService.storeOpaqueToken(savedUser.id, expiration, userDto.deviceId);

    return {
      access_token: token.token,
      user: plainToInstance(UserResponseDto, savedUser),
    };
  }

  async applyModerationRules(profilePicture?: StoredFile | null, _user?: User) {
    return;
  }

  private async checkPhoneNumberIsUnique(phone: string) {
    const existingUser = await this.userRepository.findOneBy({ phone });
    if (existingUser) {
      this.logger.info({
        message: 'Attempted registration with an existing phone number',
        userId: existingUser.id,
      });
      throw new BadRequestException([
        'لم نسطتع تسجيل حسابك بهذا الرقم اذا كنت بالفعل تملك حسابا بهذا الرقم حاول نسجيل الدخول باستخدامه',
      ]);
    }
  }

  private determineRole(isTeacher: boolean, isAdmin: boolean): Role {
    if (isAdmin) return Role.ADMIN;
    return isTeacher ? Role.TEACHER : Role.USER;
  }

  async saveAndFetchUser(userEntity: User) {
    const savedUser = await this.userRepository.save(userEntity);
    const fetchedUser = await this.findById(savedUser.id);
    if (!fetchedUser) throw new InternalServerErrorException();
    return fetchedUser;
  }

  async deleteUser(id: number) {
    const user = await this.findById(id);

    if (!user) throw new NotFoundException(['غير موجود']);

    if (user?.role === Role.ADMIN)
      throw new ForbiddenException(['لا يمكن حذف حساب المستخدم المسؤول']);

    const result = await this.userRepository.remove(user);

    this.logger.info({ message: 'user account deleted', phone: user.phone });

    return result;
  }

  async activateUser(user: User) {
    user.isActive = true;
    const result = await this.userRepository.save(user);

    this.logger.info({ message: 'user account activated', userId: user.id });

    return result;
  }

  async approveTeacher(id: number, message?: string) {
    const user = await this.getTeacherToApprove(id);

    user.isVerified = true;
    const result = await this.userRepository.save(user);

    this.logTeacherApproval(result.id);

    if (message) {
      await this.notifyUser(user, message);
    }

    this.eventEmitter.emit(UserEvent.TEACHER_APPROVED, result);

    return result;
  }

  async getTeacherToApprove(id: number): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(['غير موجود']);
    }
    if (user.role !== Role.TEACHER) {
      throw new BadRequestException(['المستخدم المحدد ليس بائع']);
    }
    if (user.isVerified) {
      throw new ConflictException('الحساب مقبول بالفعل');
    }
    return user;
  }

  private logTeacherApproval(teacherId: number) {
    this.logger.info({
      message: 'teacher have been verified',
      teacherId: teacherId,
    });
  }

  /**
   * NOTE: Replace with Events.
   * @param user
   * @param message
   */
  async notifyUser(user: User, message: string) {
    try {
      await this.phoneService.sendSmsToUser(user, message);
    } catch (e) {
      this.logger.warn({
        message: 'error sending Message',
        content: message,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        error: e.toString(),
      });
    }
  }

  async refuseUserSubmission(id: number, message: string | undefined) {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(['غير موجود']);
    }

    if (!(user.role === Role.TEACHER)) {
      throw new BadRequestException(['المستخدم المحدد ليس بائع']);
    }

    const result = await this.deleteUser(id);

    this.logger.warn({
      message: 'teacher submission have been refused',
      teacherPhone: user.phone,
    });

    if (!message) {
      return result;
    }

    try {
      await this.phoneService.sendSmsToUser(user, message);
    } catch (e) {
      this.logger.warn({
        message: 'failed to send message to user',
        error: e.toString(),
      });
    }

    return result;
  }

  async deactivateUser(user: User) {
    user.isActive = false;
    const result = await this.userRepository.save(user);

    this.logger.warn({
      message: 'user account has been deactivated',
      userId: user.id,
    });

    return result;
  }

  async changePassword(hash: string, user: User) {
    user.password = hash;
    return await this.userRepository.save(user);
  }

  buildQB(query: QueryUserDto) {
    const { role, isVerified, search, orderBy, ordering } = query;

    const qb = this.userRepository.createQueryBuilder('user');

    if (role) {
      qb.andWhere('user.role = :role', { role });
    }
    if (isVerified !== undefined) {
      qb.andWhere('user.isVerified = :isVerified', { isVerified });
    }
    if (search) {
      qb.andWhere(
        '(user.name ILIKE :search)',
        {
          search: `%${search}%`,
        },
      );
    }

    qb.orderBy(`user.${orderBy}`, ordering);

    return qb;
  }
}
