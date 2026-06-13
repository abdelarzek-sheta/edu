"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssignmentEntity = void 0;
const typeorm_1 = require("typeorm");
const course_offering_entity_1 = require("../enrollments/course-offering.entity");
/**
 * STUB — the canonical AssignmentEntity is defined in the Assignments
 * module. This trimmed copy exists so the Notifications module's
 * scheduler can compile standalone. When wiring into the full monorepo,
 * delete this file and import the real entity instead.
 */
@(0, typeorm_1.Entity)('assignments')
class AssignmentEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)({ name: 'offering_id' })
    offeringId;
    @(0, typeorm_1.ManyToOne)(() => course_offering_entity_1.CourseOfferingEntity)
    @(0, typeorm_1.JoinColumn)({ name: 'offering_id' })
    offering;
    @(0, typeorm_1.Column)()
    title;
    @(0, typeorm_1.Column)({ name: 'due_date', type: 'timestamptz' })
    dueDate;
}
exports.AssignmentEntity = AssignmentEntity;
//# sourceMappingURL=assignment.entity.js.map