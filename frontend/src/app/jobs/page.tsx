"use client";

import { useEffect, useState, useCallback } from "react";
import { CreateJobForm } from "@/components/CreateJobForm";
import { jobApi } from "@/services/jobs/job.api";
import { Job } from "@/types/job";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await jobApi.list();
    setJobs(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleClose(id: number) {
    await jobApi.close(id);
    refresh();
  }

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Job postings</h1>
        <p className="text-muted text-sm mt-1">
          Open postings are what the agent matches incoming candidates against.
        </p>
      </div>

      <div className="mb-6">
        <CreateJobForm onCreated={refresh} />
      </div>

      {loading ? (
        <p className="text-muted text-sm">Loading…</p>
      ) : jobs.length === 0 ? (
        <div className="border border-dashed border-border rounded-lg p-10 text-center text-muted text-sm">
          No job postings yet. Add one before submitting candidates.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="border border-border rounded-lg bg-surface p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium">{job.title}</h3>
                  <p className="text-sm text-muted mt-1 line-clamp-2">
                    {job.description}
                  </p>
                </div>
                {job.isOpen ? (
                  <button
                    onClick={() => handleClose(job.id)}
                    className="text-xs text-muted hover:text-ink shrink-0 ml-4"
                  >
                    Close posting
                  </button>
                ) : (
                  <span className="text-xs text-muted shrink-0 ml-4">
                    Closed
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {job.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs bg-canvas border border-border rounded-full px-2 py-0.5 font-mono"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
