/**
 * STUB — canonical FinancialAccountEntity lives in the Payments module.
 */
export declare class FinancialAccountEntity {
    id: string;
    studentId: string;
}
/**
 * STUB — canonical InvoiceEntity lives in the Payments module.
 */
export declare class InvoiceEntity {
    id: string;
    accountId: string;
    account: FinancialAccountEntity;
    title: string;
    amountDue: number;
    amountPaid: number;
    status: string;
    dueDate: Date;
}
//# sourceMappingURL=invoice.entity.d.ts.map