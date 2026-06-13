"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CourseOfferingEntity = exports.CourseEntity = void 0;
const typeorm_1 = require("typeorm");
/**
 * STUB — canonical CourseEntity lives in the Courses module.
 */
@(0, typeorm_1.Entity)('courses')
class CourseEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)()
    code;
    @(0, typeorm_1.Column)()
    title;
}
exports.CourseEntity = CourseEntity;
/**
 * STUB — canonical CourseOfferingEntity lives in the Courses module.
 */
@(0, typeorm_1.Entity)('course_offerings')
class CourseOfferingEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)({ name: 'course_id' })
    courseId;
    @(0, typeorm_1.ManyToOne)(() => CourseEntity)
    @(0, typeorm_1.JoinColumn)({ name: 'course_id' })
    course;
    @(0, typeorm_1.Column)({ name: 'instructor_id' })
    instructorId;
}
exports.CourseOfferingEntity = CourseOfferingEntity;
//# sourceMappingURL=course-offering.entity.js.map