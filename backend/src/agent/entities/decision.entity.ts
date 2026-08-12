import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Candidate } from '../../candidates/entities/candidate.entity';


@Table({ tableName: 'decision_logs', timestamps: true })
export class DecisionLog extends Model {
  @ForeignKey(() => Candidate)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare candidateId: number;

  @BelongsTo(() => Candidate)
  declare candidate: Candidate;

  @Column({ type: DataType.STRING, allowNull: false })
  declare toolName: string;

  @Column({ type: DataType.JSONB, allowNull: false })
  declare input: Record<string, any>;

  @Column({ type: DataType.JSONB, allowNull: true })
  declare output: Record<string, any> | null;

  @Column({ type: DataType.INTEGER, allowNull: false })
  declare stepNumber: number;
}