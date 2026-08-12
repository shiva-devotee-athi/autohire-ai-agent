'use client';

import Link from 'next/link';
import { StatusBadge } from './StatusBadge';
import { Candidate } from '@/types/candidate';

export function CandidateTable({ candidates }: { candidates: Candidate[] }) {
  if (candidates.length === 0) {
    return (
      <div className="border border-dashed border-border rounded-lg p-10 text-center text-muted text-sm">
        No candidates yet. Submit one above to see the agent run.
      </div>
    );
  }

  return (
    <div className="border border-border rounded-lg bg-surface overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted uppercase tracking-wide">
            <th className="px-4 py-3 font-medium">Candidate</th>
            <th className="px-4 py-3 font-medium">Fit score</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Submitted</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((c) => (
            <tr key={c.id} className="border-b border-border last:border-0 hover:bg-canvas transition-colors">
              <td className="px-4 py-3">
                <Link href={`/candidates/${c.id}`} className="block">
                  <div className="font-medium text-ink">{c.name}</div>
                  <div className="text-xs text-muted">{c.email}</div>
                </Link>
              </td>
              <td className="px-4 py-3 font-mono text-sm">
                {c.fitScore !== null ? c.fitScore.toFixed(2) : '—'}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={c.status} />
              </td>
              <td className="px-4 py-3 text-muted text-xs">
                {new Date(c.createdAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
