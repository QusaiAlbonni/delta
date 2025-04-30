import { BaseEntity, Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('ads')
@Index('idx_ad_start_date_end_date', ['startDate', 'endDate'])
export class Ad extends BaseEntity{
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'title', type: 'varchar', length: '250' })
  title: string;

  @Column({ name: 'ad_image', type: 'varchar' })
  image: string;

  @Column({ name: 'start_date', type: 'timestamptz' })
  startDate: Date;
  
  @Column({ name: 'end_date', type: 'timestamptz' })
  endDate: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}