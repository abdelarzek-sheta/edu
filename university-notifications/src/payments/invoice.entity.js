"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoiceEntity = exports.FinancialAccountEntity = void 0;
const typeorm_1 = require("typeorm");
/**
 * STUB — canonical FinancialAccountEntity lives in the Payments module.
 */
@(0, typeorm_1.Entity)('financial_accounts')
class FinancialAccountEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)({ name: 'student_id' })
    studentId;
}
exports.FinancialAccountEntity = FinancialAccountEntity;
/**
 * STUB — canonical InvoiceEntity lives in the Payments module.
 */
@(0, typeorm_1.Entity)('invoices')
class InvoiceEntity {
    @(0, typeorm_1.PrimaryGeneratedColumn)('uuid')
    id;
    @(0, typeorm_1.Column)({ name: 'account_id' })
    accountId;
    @(0, typeorm_1.ManyToOne)(() => FinancialAccountEntity)
    @(0, typeorm_1.JoinColumn)({ name: 'account_id' })
    account;
    @(0, typeorm_1.Column)()
    title;
    @(0, typeorm_1.Column)({ name: 'amount_due', type: 'numeric' })
    amountDue;
    @(0, typeorm_1.Column)({ name: 'amount_paid', type: 'numeric', default: 0 })
    amountPaid;
    @(0, typeorm_1.Column)({ type: 'varchar', default: 'pending' })
    status;
    @(0, typeorm_1.Column)({ name: 'due_date', type: 'date' })
    dueDate;
}
exports.InvoiceEntity = InvoiceEntity;
//# sourceMappingURL=invoice.entity.js.map