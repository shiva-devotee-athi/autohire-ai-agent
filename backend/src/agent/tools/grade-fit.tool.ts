import { tool } from 'ai';
import { z } from 'zod';
import { JobsService } from '../../jobs/jobs.service';
import { CandidatesService } from '../../candidates/candidates.service';

export function buildGradeFitTool(candidatesService: CandidatesService, jobsService: JobsService) {
  return tool({
    description:
      'Score how well a candidate fits a specific job by comparing resume text against required skills. Returns a 0-1 fit score and the list of missing skills.',
    inputSchema: z.object({
      candidateId: z.number(),
      jobId: z.number(),
    }),
    execute: async ({ candidateId, jobId }) => {
      const [candidate, job] = await Promise.all([
        candidatesService.findOne(candidateId),
        jobsService.findOne(jobId),
      ]);

      const resumeLower = candidate.resumeText.toLowerCase();
      const missingSkills = job.requiredSkills.filter(
        (skill) => !resumeLower.includes(skill.toLowerCase()),
      );
      const matchedCount = job.requiredSkills.length - missingSkills.length;
      const fitScore = job.requiredSkills.length
        ? Number((matchedCount / job.requiredSkills.length).toFixed(2))
        : 0;

      await candidatesService.updateStatus(candidateId, candidate.status, {
        matchedJobId: jobId,
        fitScore,
      });

      return { fitScore, missingSkills, matchedCount, totalRequired: job.requiredSkills.length };
    },
  });
}