import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { CourseOfferingEntity } from '../enrollments/course-offering.entity';

/**
 * STUB — the canonical AssignmentEntity is defined in the Assignments
 * module. This trimmed copy exists so the Notifications module's
 * scheduler can compile standalone. When wiring into the full monorepo,
 * delete this file and import the real entity instead.
 */
@Entity('assignments')
export class AssignmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'offering_id' })
  offeringId: string;

  @ManyToOne(() => CourseOfferingEntity)
  @JoinColumn({ name: 'offering_id' })
  offering: CourseOfferingEntity;

  @Column()
  title: string;

  @Column({ name: 'due_date', type: 'timestamptz' })
  dueDate: Date;
}
