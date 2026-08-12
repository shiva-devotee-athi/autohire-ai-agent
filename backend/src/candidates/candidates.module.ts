import { forwardRef, Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Candidate } from './entities/candidate.entity';
import { DecisionLog } from '../agent/entities/decision.entity';
import { CandidatesService } from './candidates.service';
import { CandidatesController } from './candidates.controller';
import { EmbeddingsModule } from '../embeddings/embeddings.module';
import { AgentModule } from '../agent/agent.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Candidate, DecisionLog]),
    EmbeddingsModule,
    forwardRef(() => AgentModule), // circular: Candidates triggers Agent, Agent updates Candidates
  ],
  controllers: [CandidatesController],
  providers: [CandidatesService],
  exports: [CandidatesService],
})
export class CandidatesModule {}