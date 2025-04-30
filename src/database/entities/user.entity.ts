import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  BeforeInsert,
  BaseEntity,
} from 'typeorm';
import { Token } from './token.entity';
import { LegalDoc } from './legal-documents.entity';
import { getCountryFromPhoneNumber } from '../../phone/utils';
import { Notification } from './notification.entity';
import { FCMDevice } from './fcm-device.entity';

export enum Role {
  ADMIN = 'admin',
  USER = 'user',
  TEACHER = 'teacher',
}

@Entity('users')
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'first_name', type: 'varchar', length: 50, nullable: true })
  firstName?: string | null;

  @Column({ name: 'last_name', type: 'varchar', length: 50, nullable: true })
  lastName?: string | null;

  @Column({ name: 'phone', type: 'varchar', length: 25, unique: true })
  @Index({ unique: true })
  phone: string;

  @Column({ name: 'password', type: 'varchar', length: 255, nullable: true })
  password?: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: false })
  isActive: boolean;

  @Column({ name: 'is_verified', type: 'boolean', default: true })
  isVerified: boolean;

  @Column({
    name: 'role',
    type: 'enum',
    enum: Role,
    default: Role.USER,
  })
  role: Role;

  @Column({ name: 'profile_picture', type: 'varchar', nullable: true })
  profilePicture?: string | null;

  @Column({ name: 'country', type: 'varchar', nullable: true })
  country?: string | null;

  @OneToMany(() => Token, (token) => token.user)
  tokens: Token[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  @OneToMany(() => LegalDoc, (doc) => doc.user)
  docs: LegalDoc[];

  @OneToMany(() => FCMDevice, (device) => device.user)
  devices: FCMDevice[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  currentToken: Token | null = null;
  isAuthenticated: boolean = false;

  @BeforeInsert()
  resolveCountry() {
    this.country = getCountryFromPhoneNumber(this.phone);
  }

  @BeforeInsert()
  activateAdmins() {
    if (this.isAdminUser) {
      this.isActive = true;
      this.isVerified = true;
    }
  }

  @BeforeInsert()
  verifyNonSellers() {
    if (this.role !== Role.TEACHER) {
      this.isVerified = true;
    }
  }

  get fullName() {
    return this.firstName + ' ' + this.lastName;
  }

  get isCustomerUser(): boolean {
    return this.role === Role.USER;
  }
  get isTeacherUser(): boolean {
    return this.role === Role.TEACHER;
  }
  get isAdminUser(): boolean {
    return this.role === Role.ADMIN;
  }
}
