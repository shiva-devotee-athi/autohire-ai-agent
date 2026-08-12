'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Candidate } from "@/types/candidate";
import type { DecisionLog } from "@/types/decision-log";
import { StatusBadge } from '@/components/StatusBadge';
import { DecisionLogTimeline } from '@/components/DecisionLogTimeline';
import { candidateApi } from '@/services/candidates/candidate.api';
import { agentApi } from '@/services/agent/agent.api';

export default function CandidateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [logs, setLogs] = useState<DecisionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<'approve' | 'reject' | null>(null);

  const refresh = useCallback(async () => {
    const [c, l] = await Promise.all([agentApi.reprocessCandidate(id), candidateApi.getDecisionLog(id)]);
    setCandidate(c);
    setLogs(l);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 3000);
    return () => clearInterval(interval);
  }, [refresh]);

  async function handleApprove() {
    setActionLoading('approve');
    setActionError(null);
    try {
      await agentApi.approveCandidate(id);
      await refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Approve failed');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleReject() {
    setActionLoading('reject');
    setActionError(null);
    try {
      await agentApi.rejectCandidate(id);
      await refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Reject failed');
    } finally {
      setActionLoading(null);
    }
  }

  if (loading || !candidate) {
    return <div className="px-8 py-10 text-muted text-sm">Loading…</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <button
        onClick={() => router.push('/')}
        className="text-xs text-muted hover:text-ink mb-6 inline-block"
      >
        ← Back to candidates
      </button>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{candidate.name}</h1>
          <p className="text-muted text-sm mt-1">{candidate.email}</p>
        </div>
        <StatusBadge status={candidate.status} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="border border-border rounded-lg bg-surface p-4">
          <div className="text-xs text-muted uppercase tracking-wide mb-1">Fit score</div>
          <div className="text-xl font-mono font-medium">
            {candidate.fitScore !== null ? candidate.fitScore.toFixed(2) : '—'}
          </div>
        </div>
        <div className="border border-border rounded-lg bg-surface p-4">
          <div className="text-xs text-muted uppercase tracking-wide mb-1">Matched job</div>
          <div className="text-xl font-mono font-medium">
            {candidate.matchedJobId ?? '—'}
          </div>
        </div>
        <div className="border border-border rounded-lg bg-surface p-4">
          <div className="text-xs text-muted uppercase tracking-wide mb-1">Submitted</div>
          <div className="text-sm font-medium mt-1">
            {new Date(candidate.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>

      {candidate.status === 'awaiting_review' && (
        <div className="border border-status-review/30 bg-orange-50 rounded-lg p-4 mb-8">
          <div className="text-sm font-medium text-ink mb-1">Flagged for human review</div>
          {candidate.reviewReason && (
            <p className="text-sm text-ink/80 mb-3">{candidate.reviewReason}</p>
          )}
          {actionError && <p className="text-sm text-status-rejected mb-2">{actionError}</p>}
          <div className="flex gap-2">
            <button
              onClick={handleApprove}
              disabled={actionLoading !== null}
              className="px-3 py-1.5 rounded-md bg-status-approved text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              {actionLoading === 'approve' ? 'Approving…' : 'Approve'}
            </button>
            <button
              onClick={handleReject}
              disabled={actionLoading !== null}
              className="px-3 py-1.5 rounded-md bg-status-rejected text-white text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              {actionLoading === 'reject' ? 'Rejecting…' : 'Reject'}
            </button>
          </div>
        </div>
      )}

      {candidate.draftedEmail && (
        <div className="border border-border rounded-lg bg-surface p-4 mb-8">
          <div className="text-xs text-muted uppercase tracking-wide mb-2">Drafted email</div>
          <p className="text-sm whitespace-pre-wrap">{candidate.draftedEmail}</p>
        </div>
      )}

      <DecisionLogTimeline logs={logs} />

      <details className="mt-8">
        <summary className="text-xs text-muted cursor-pointer hover:text-ink">
          View raw resume text
        </summary>
        <pre className="mt-2 text-xs font-mono whitespace-pre-wrap bg-canvas border border-border rounded-md p-3">
          {candidate.resumeText}
        </pre>
      </details>
    </div>
  );
}
