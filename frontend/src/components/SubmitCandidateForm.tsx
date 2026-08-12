'use client';

import { useState } from 'react';
import { candidateApi } from '@/services/candidates/candidate.api';

export function SubmitCandidateForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await candidateApi.submit({ name, email, resumeText });
      setName('');
      setEmail('');
      setResumeText('');
      setOpen(false);
      onSubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="px-4 py-2 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent/90 transition-colors"
      >
        Submit candidate
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-border rounded-lg bg-surface p-5 flex flex-col gap-3 max-w-xl"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">New candidate</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-muted hover:text-ink text-sm"
        >
          Cancel
        </button>
      </div>

      <div className="flex gap-3">
        <input
          required
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
      </div>

      <textarea
        required
        placeholder="Paste resume text here…"
        value={resumeText}
        onChange={(e) => setResumeText(e.target.value)}
        rows={6}
        className="border border-border rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-accent/40"
      />

      {error && <p className="text-sm text-status-rejected">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="self-start px-4 py-2 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
      >
        {submitting ? 'Submitting…' : 'Submit and run agent'}
      </button>
    </form>
  );
}
