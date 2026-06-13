import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { CourseOfferingEntity } from './course-offering.entity';

/**
 * STUB — canonical EnrollmentEntity lives in the Enrollments module.
 */
@Entity('enrollments')
export class EnrollmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'student_id' })
  studentId: string;

  @Column({ name: 'offering_id' })
  offeringId: string;

  @ManyToOne(() => CourseOfferingEntity)
  @JoinColumn({ name: 'offering_id' })
  offering: CourseOfferingEntity;

  @Column({ type: 'varchar', default: 'active' })
  status: string;
}
