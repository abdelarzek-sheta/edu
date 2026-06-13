import { CourseOfferingEntity } from '../enrollments/course-offering.entity';
/**
 * STUB — the canonical AssignmentEntity is defined in the Assignments
 * module. This trimmed copy exists so the Notifications module's
 * scheduler can compile standalone. When wiring into the full monorepo,
 * delete this file and import the real entity instead.
 */
export declare class AssignmentEntity {
    id: string;
    offeringId: string;
    offering: CourseOfferingEntity;
    title: string;
    dueDate: Date;
}
//# sourceMappingURL=assignment.entity.d.ts.map