import { tool } from 'ai';
import { z } from 'zod';
import { CandidatesService } from '../../candidates/candidates.service';
import { CandidateStatus } from '../../candidates/entities/candidate.entity';

export function buildFlagForReviewTool(candidatesService: CandidatesService) {
  return tool({
    description:
      'Pause processing and flag a candidate for human review. Use this when the fit score is borderline (roughly 0.4-0.7) rather than clearly strong or clearly weak.',
    inputSchema: z.object({
      candidateId: z.number(),
      reason: z.string(),
    }),
    execute: async ({ candidateId, reason }) => {
      await candidatesService.updateStatus(candidateId, CandidateStatus.AWAITING_REVIEW, {
        reviewReason: reason,
      });
      return { flagged: true, status: CandidateStatus.AWAITING_REVIEW };
    },
  });
}