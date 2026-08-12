import { tool } from 'ai';
import { z } from 'zod';
import { JobsService } from '../../jobs/jobs.service';
import { CandidatesService } from '../../candidates/candidates.service';

export function buildSearchJobsTool(
  candidatesService: CandidatesService,
  jobsService: JobsService,
) {
  return tool({
    description:
      'Find the top matching open job postings for a candidate using vector similarity search over resume vs. job description embeddings.',
    inputSchema: z.object({
      candidateId: z.number(),
      limit: z.number().optional().default(5),
    }),
    execute: async ({ candidateId, limit }) => {
      const embedding = await candidatesService.getEmbedding(candidateId);
      const matches = await jobsService.findMatchingJobs(embedding, limit);
      return { matches };
    },
      
  });
}
