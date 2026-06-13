"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnrollmentEntity = void 0;
const typeorm_1 = require("typeorm");
const course_offering_entity_1 = require("./course-offering.entity");
/**
 * STUB — canonical EnrollmentEntity lives in the Enrollments module.
 */
@(0, typeorm_1.Entity)('enrollments')
class EnrollmentEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)({ name: 'student_id' })
    studentId;
    @(0, typeorm_1.Column)({ name: 'offering_id' })
    offeringId;
    @(0, typeorm_1.ManyToOne)(() => course_offering_entity_1.CourseOfferingEntity)
    @(0, typeorm_1.JoinColumn)({ name: 'offering_id' })
    offering;
    @(0, typeorm_1.Column)({ type: 'varchar', default: 'active' })
    status;
}
exports.EnrollmentEntity = EnrollmentEntity;
//# sourceMappingURL=enrollment.entity.js.map