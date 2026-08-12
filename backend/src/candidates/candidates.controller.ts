import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { CandidatesService } from './candidates.service';
import { CreateCandidateDto } from './dto/create-candidate.dto';
import { AgentService } from '../agent/agent.service';

@Controller('candidates')
export class CandidatesController {
  constructor(
    private readonly candidatesService: CandidatesService,
    private readonly agentService: AgentService,
  ) {}
  
  @Post()
  async create(@Body() dto: CreateCandidateDto) {
    const candidate = await this.candidatesService.create(dto);
    this.agentService.processCandidate(candidate.id).catch((err) => {
      console.error(
        `Agent processing failed for candidate ${candidate.id}:`,
        err,
      );
    });
    return candidate;
  }

  @Get()
  findAll() {
    return this.candidatesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.candidatesService.findOne(id);
  }

  @Get(':id/decision-log')
  getDecisionLog(@Param('id', ParseIntPipe) id: number) {
    return this.candidatesService.getDecisionLog(id);
  }
}
