'use client';

import { useState } from 'react';
import type { DecisionLog } from '@/lib/api';

const TOOL_CONFIG: Record<string, { label: string; color: string }> = {
  searchJobs: { label: 'Searched job postings', color: '#4F46E5' },
  gradeFit: { label: 'Graded fit', color: '#0891B2' },
  flagForReview: { label: 'Flagged for review', color: '#EA580C' },
  draftOutreach: { label: 'Drafted outreach', color: '#059669' },
};

function ToolRow({ log }: { log: DecisionLog }) {
  const [expanded, setExpanded] = useState(false);
  const config = TOOL_CONFIG[log.toolName] ?? { label: log.toolName, color: '#6B7280' };

  return (
    <li className="relative pl-8">
      <span
        className="absolute left-0 top-1.5 w-3 h-3 rounded-full border-2 border-surface"
        style={{ backgroundColor: config.color }}
      />
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full text-left group"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-mono text-muted">step {log.stepNumber + 1}</span>
            <span className="text-sm font-medium text-ink">{config.label}</span>
            <code className="text-xs font-mono text-muted">{log.toolName}()</code>
          </div>
          <span className="text-xs text-muted group-hover:text-ink transition-colors">
            {expanded ? 'hide' : 'details'}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="mt-2 mb-1 rounded-md bg-canvas border border-border p-3 flex flex-col gap-2">
          <div>
            <div className="text-[10px] uppercase tracking-wide text-muted mb-1">Input</div>
            <pre className="text-xs font-mono overflow-x-auto">
              {JSON.stringify(log.input, null, 2)}
            </pre>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wide text-muted mb-1">Output</div>
            <pre className="text-xs font-mono overflow-x-auto">
              {JSON.stringify(log.output, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </li>
  );
}

export function DecisionLogTimeline({ logs }: { logs: DecisionLog[] }) {
  if (logs.length === 0) {
    return (
      <div className="border border-dashed border-border rounded-lg p-6 text-center text-muted text-sm">
        No agent activity yet.
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-semibold mb-4">Agent decision log</h3>
      <ol className="relative flex flex-col gap-5 border-l border-border ml-1.5">
        {logs.map((log) => (
          <ToolRow key={log.id} log={log} />
        ))}
      </ol>
    </div>
  );
}
