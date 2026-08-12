'use client';

import { useState } from 'react';
import { jobApi } from '@/services/jobs/job.api';

export function CreateJobForm({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const requiredSkills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await jobApi.create({ title, description, requiredSkills });
      setTitle('');
      setDescription('');
      setSkillsText('');
      setOpen(false);
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Creation failed');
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
        New job posting
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-border rounded-lg bg-surface p-5 flex flex-col gap-3 max-w-xl"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">New job posting</h3>
        <button type="button" onClick={() => setOpen(false)} className="text-muted hover:text-ink text-sm">
          Cancel
        </button>
      </div>

      <input
        required
        placeholder="Job title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
      />
      <textarea
        required
        placeholder="Job description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={4}
        className="border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
      />
      <input
        required
        placeholder="Required skills, comma separated (e.g. React, Node.js, PostgreSQL)"
        value={skillsText}
        onChange={(e) => setSkillsText(e.target.value)}
        className="border border-border rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-accent/40"
      />

      {error && <p className="text-sm text-status-rejected">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="self-start px-4 py-2 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent/90 disabled:opacity-50 transition-colors"
      >
        {submitting ? 'Creating…' : 'Create posting'}
      </button>
    </form>
  );
}
