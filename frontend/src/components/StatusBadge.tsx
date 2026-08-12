import { CandidateStatus } from "@/types/candidate";

const STATUS_CONFIG: Record<CandidateStatus, { label: string; color: string; bg: string }> = {
  pending: { label: 'Pending', color: '#6B7280', bg: '#F3F4F6' },
  processing: { label: 'Processing', color: '#D97706', bg: '#FEF3C7' },
  awaiting_review: { label: 'Awaiting Review', color: '#EA580C', bg: '#FFEDD5' },
  approved: { label: 'Approved', color: '#059669', bg: '#D1FAE5' },
  rejected: { label: 'Rejected', color: '#DC2626', bg: '#FEE2E2' },
  outreach_sent: { label: 'Outreach Sent', color: '#2563EB', bg: '#DBEAFE' },
};

export function StatusBadge({ status }: { status: CandidateStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{ color: config.color, backgroundColor: config.bg }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: config.color }} />
      {config.label}
    </span>
  );
}
