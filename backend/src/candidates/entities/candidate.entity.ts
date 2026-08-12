import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { DecisionLog } from '../../agent/entities/decision.entity';

export enum CandidateStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  AWAITING_REVIEW = 'awaiting_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  OUTREACH_SENT = 'outreach_sent',
}

@Table({ tableName: 'candidates', timestamps: true })
export class Candidate extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  declare email: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare resumeText: string;

  @Column({ type: DataType.ARRAY(DataType.FLOAT), allowNull: true })
  declare embedding: number[] | null;

  @Column({
    type: DataType.ENUM(...Object.values(CandidateStatus)),
    defaultValue: CandidateStatus.PENDING,
  })
  declare status: CandidateStatus;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare reviewReason: string | null;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare matchedJobId: number | null;

  @Column({ type: DataType.FLOAT, allowNull: true })
  declare fitScore: number | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare draftedEmail: string | null;

  @HasMany(() => DecisionLog)
  declare decisionLogs: DecisionLog[];
}