import { SequelizeModuleOptions } from '@nestjs/sequelize';
import { Candidate } from '../candidates/entities/candidate.entity';
import { Job } from '../jobs/entities/job.entity';
import { DecisionLog } from '../agent/entities/decision.entity';

export const databaseConfig: SequelizeModuleOptions = {
  dialect: 'postgres',

  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'hire-agent',
  models: [Candidate, Job, DecisionLog],
  autoLoadModels: true,
  sync: { force: false, alter: true },

  // Migrations handle schema changes in prod — never use synchronize/sync here.
  // synchronize: false,
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
};
