import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';

/**
 * STUB — canonical FinancialAccountEntity lives in the Payments module.
 */
@Entity('financial_accounts')
export class FinancialAccountEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'student_id' })
  studentId: string;
}

/**
 * STUB — canonical InvoiceEntity lives in the Payments module.
 */
@Entity('invoices')
export class InvoiceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'account_id' })
  accountId: string;

  @ManyToOne(() => FinancialAccountEntity)
  @JoinColumn({ name: 'account_id' })
  account: FinancialAccountEntity;

  @Column()
  title: string;

  @Column({ name: 'amount_due', type: 'numeric' })
  amountDue: number;

  @Column({ name: 'amount_paid', type: 'numeric', default: 0 })
  amountPaid: number;

  @Column({ type: 'varchar', default: 'pending' })
  status: string;

  @Column({ name: 'due_date', type: 'date' })
  dueDate: Date;
}
