import { forwardRef, Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DecisionLog } from './entities/decision.entity';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { CandidatesModule } from '../candidates/candidates.module';
import { JobsModule } from '../jobs/jobs.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    SequelizeModule.forFeature([DecisionLog]),
    forwardRef(() => CandidatesModule),
    JobsModule,
    EmailModule,
  ],
  controllers: [AgentController],
  providers: [AgentService],
  exports: [AgentService],
})
export class AgentModule {}
