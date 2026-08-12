import { tool } from 'ai';
import { z } from 'zod';
import { CandidatesService } from '../../candidates/candidates.service';
import { EmailService } from '../../email/email.service';

export function buildDraftOutreachTool(
  candidatesService: CandidatesService,
  emailService: EmailService,
) {
  return tool({
    description:
      'Draft a personalized outreach or rejection email for a candidate based on their fit score. This only SAVES a draft — it never sends. Sending requires separate human approval.',
    inputSchema: z.object({
      candidateId: z.number(),
      candidateEmail: z.string(),
      message: z.string(),
    }),
    execute: async ({ candidateId, candidateEmail, message }) => {
      await emailService.saveDraft(candidateEmail, message);
      await candidatesService.updateFields(candidateId, { draftedEmail: message });
      return { drafted: true };
    },
  });
}