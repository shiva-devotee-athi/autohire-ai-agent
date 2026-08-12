import {
  forwardRef,
  Inject,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { InjectModel } from '@nestjs/sequelize';
import { DecisionLog } from './entities/decision.entity';
import { CandidatesService } from '../candidates/candidates.service';
import { CandidateStatus } from '../candidates/entities/candidate.entity';
import { JobsService } from '../jobs/jobs.service';
import { EmailService } from '../email/email.service';
import { buildSearchJobsTool } from './tools/search-jobs.tool';
import { buildGradeFitTool } from './tools/grade-fit.tool';
import { buildFlagForReviewTool } from './tools/flag-for-review.tool';
import { buildDraftOutreachTool } from './tools/draft-outreach.tool';

const SYSTEM_PROMPT = `You are an AI recruiting assistant screening a single candidate.
Steps to follow:
1. Call searchJobs to find matching open roles for this candidate.
2. Call gradeFit against the best-matching job to get a fit score.
3. If the fit score is clearly strong (>0.7) or clearly weak (<0.4), call draftOutreach
   with an appropriate personalized message (positive next-step or polite rejection).
4. If the fit score is borderline (0.4-0.7), call flagForReview instead of drafting
   anything, and explain why in the reason.
Only call draftOutreach OR flagForReview, never both, and only after gradeFit has run.`;

@Injectable()
export class AgentService {
  constructor(
    @InjectModel(DecisionLog)
    private readonly decisionLogModel: typeof DecisionLog,
    @Inject(forwardRef(() => CandidatesService))
    private readonly candidatesService: CandidatesService,
    private readonly jobsService: JobsService,
    private readonly emailService: EmailService,
  ) {}

  async processCandidate(candidateId: number): Promise<any> {
    const candidate = await this.candidatesService.findOne(candidateId);
    await this.candidatesService.updateStatus(
      candidateId,
      CandidateStatus.PROCESSING,
    );

    const tools = {
      searchJobs: buildSearchJobsTool(this.candidatesService, this.jobsService),
      gradeFit: buildGradeFitTool(this.candidatesService, this.jobsService),
      flagForReview: buildFlagForReviewTool(this.candidatesService),
      draftOutreach: buildDraftOutreachTool(
        this.candidatesService,
        this.emailService,
      ),
    };

    const result = await generateText({
      model: openai('gpt-4o'),
      instructions: SYSTEM_PROMPT,
      prompt: `Candidate #${candidateId} (${candidate.name}). Resume:\n${candidate.resumeText}`,
      maxRetries: 6,
      tools,
    });

    // Persist every tool call the model made, in order, so the dashboard
    // can render the full reasoning trace after the fact.
    let stepNumber = 0;
    for (const step of result.steps) {
      for (const call of step.toolCalls) {
        const matchingResult = step.toolResults.find(
          (r) => r.toolCallId === call.toolCallId,
        );
        await this.decisionLogModel.create({
          candidateId,
          toolName: call.toolName,
          input: call.input,
          output: matchingResult?.output ?? null,
          stepNumber: stepNumber++,
        } as any);
      }
    }

    return result;
  }

  async approve(candidateId: number): Promise<void> {
    const candidate = await this.candidatesService.findOne(candidateId);
    if (candidate.status !== CandidateStatus.AWAITING_REVIEW) {
      throw new BadRequestException(
        `Candidate ${candidateId} is not awaiting review (status: ${candidate.status})`,
      );
    }
    await this.candidatesService.updateStatus(
      candidateId,
      CandidateStatus.APPROVED,
    );

    if (candidate.draftedEmail) {
      await this.emailService.sendApprovedEmail(
        candidate.email,
        'Update on your application',
        candidate.draftedEmail,
      );
      await this.candidatesService.updateStatus(
        candidateId,
        CandidateStatus.OUTREACH_SENT,
      );
    }
  }

  async reject(candidateId: number, reason?: string): Promise<void> {
    const candidate = await this.candidatesService.findOne(candidateId);
    if (candidate.status !== CandidateStatus.AWAITING_REVIEW) {
      throw new BadRequestException(
        `Candidate ${candidateId} is not awaiting review (status: ${candidate.status})`,
      );
    }
    await this.candidatesService.updateStatus(
      candidateId,
      CandidateStatus.REJECTED,
      {
        reviewReason: reason ?? candidate.reviewReason,
      },
    );
  }
}
