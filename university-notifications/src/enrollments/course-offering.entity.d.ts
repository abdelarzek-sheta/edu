/**
 * STUB — canonical CourseEntity lives in the Courses module.
 */
export declare class CourseEntity {
    id: string;
    code: string;
    title: string;
}
/**
 * STUB — canonical CourseOfferingEntity lives in the Courses module.
 */
export declare class CourseOfferingEntity {
    id: string;
    courseId: string;
    course: CourseEntity;
    instructorId: string;
}
//# sourceMappingURL=course-offering.entity.d.ts.map