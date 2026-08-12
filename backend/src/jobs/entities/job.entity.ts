import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({ tableName: 'jobs', timestamps: true })
export class Job extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  declare title: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare description: string;

  @Column({
    type: DataType.ARRAY(DataType.TEXT),
    allowNull: false,
    defaultValue: [],
  })
  declare requiredSkills: string[];

  @Column({ type: DataType.ARRAY(DataType.FLOAT), allowNull: true })
  declare embedding: number[] | null;

  @Column({ type: DataType.BOOLEAN, defaultValue: true })
  declare isOpen: boolean;
}
