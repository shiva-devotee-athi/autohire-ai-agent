import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { AgentService } from './agent.service';
import { RejectCandidateDto } from './dto/reject-candidate.dto';

@Controller('agent')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  // Manual re-run trigger — useful if a candidate needs reprocessing
  // (e.g. after a new job posting was added), separate from the automatic
  // trigger that fires on candidate creation.
  @Post('candidates/:id/process')
  processCandidate(@Param('id', ParseIntPipe) id: number) {
    return this.agentService.processCandidate(id);
  }

  @Post('candidates/:id/approve')
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.agentService.approve(id);
  }

  @Post('candidates/:id/reject')
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RejectCandidateDto,
  ) {
    return this.agentService.reject(id, dto.reason);
  }
}
