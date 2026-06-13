"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MeetingEntity = void 0;
const typeorm_1 = require("typeorm");
const course_offering_entity_1 = require("../enrollments/course-offering.entity");
/**
 * STUB — canonical MeetingEntity lives in the Meetings module.
 */
@(0, typeorm_1.Entity)('meetings')
class MeetingEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)({ name: 'offering_id', nullable: true })
    offeringId;
    @(0, typeorm_1.ManyToOne)(() => course_offering_entity_1.CourseOfferingEntity, { nullable: true })
    @(0, typeorm_1.JoinColumn)({ name: 'offering_id' })
    offering;
    @(0, typeorm_1.Column)()
    title;
    @(0, typeorm_1.Column)({ type: 'varchar' })
    platform;
    @(0, typeorm_1.Column)({ name: 'start_time', type: 'timestamptz' })
    startTime;
    @(0, typeorm_1.Column)({ type: 'varchar', default: 'scheduled' })
    status;
    @(0, typeorm_1.Column)({ name: 'created_by' })
    createdBy;
}
exports.MeetingEntity = MeetingEntity;
//# sourceMappingURL=meeting.entity.js.map