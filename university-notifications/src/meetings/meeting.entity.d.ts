import { CourseOfferingEntity } from '../enrollments/course-offering.entity';
/**
 * STUB — canonical MeetingEntity lives in the Meetings module.
 */
export declare class MeetingEntity {
    id: string;
    offeringId: string;
    offering: CourseOfferingEntity;
    title: string;
    platform: string;
    startTime: Date;
    status: string;
    createdBy: string;
}
//# sourceMappingURL=meeting.entity.d.ts.map