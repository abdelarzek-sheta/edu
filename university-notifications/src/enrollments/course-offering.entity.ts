import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';

/**
 * STUB — canonical CourseEntity lives in the Courses module.
 */
@Entity('courses')
export class CourseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  code: string;

  @Column()
  title: string;
}

/**
 * STUB — canonical CourseOfferingEntity lives in the Courses module.
 */
@Entity('course_offerings')
export class CourseOfferingEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'course_id' })
  courseId: string;

  @ManyToOne(() => CourseEntity)
  @JoinColumn({ name: 'course_id' })
  course: CourseEntity;

  @Column({ name: 'instructor_id' })
  instructorId: string;
}
