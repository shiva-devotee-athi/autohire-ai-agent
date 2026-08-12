
export type CandidateStatus =
  | 'pending'
  | 'processing'
  | 'awaiting_review'
  | 'approved'
  | 'rejected'
  | 'outreach_sent';

export interface Candidate {
  id: number;
  name: string;
  email: string;
  resumeText: string;
  status: CandidateStatus;
  reviewReason: string | null;
  matchedJobId: number | null;
  fitScore: number | null;
  draftedEmail: string | null;
  createdAt: string;
  updatedAt: string;
}