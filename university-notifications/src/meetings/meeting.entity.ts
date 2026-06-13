import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { CourseOfferingEntity } from '../enrollments/course-offering.entity';

/**
 * STUB — canonical MeetingEntity lives in the Meetings module.
 */
@Entity('meetings')
export class MeetingEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'offering_id', nullable: true })
  offeringId: string;

  @ManyToOne(() => CourseOfferingEntity, { nullable: true })
  @JoinColumn({ name: 'offering_id' })
  offering: CourseOfferingEntity;

  @Column()
  title: string;

  @Column({ type: 'varchar' })
  platform: string;

  @Column({ name: 'start_time', type: 'timestamptz' })
  startTime: Date;

  @Column({ type: 'varchar', default: 'scheduled' })
  status: string;

  @Column({ name: 'created_by' })
  createdBy: string;
}
