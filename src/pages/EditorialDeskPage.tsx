import { useEffect, useState } from 'react';
import { getEditorialQueue } from '../lib/api';
import type { CommunitySubmission, DossierItem } from '../types';

export function EditorialDeskPage() {
  const [drafts, setDrafts] = useState<
    Array<DossierItem & { candidate_name: string; candidate_slug: string }>
  >([]);
  const [submissions, setSubmissions] = useState<CommunitySubmission[]>([]);

  useEffect(() => {
    getEditorialQueue().then((res) => {
      setDrafts(res.draftItems);
      setSubmissions(res.communitySubmissions);
    });
  }, []);

  return (
    <div className="space-y-8">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          Human-in-the-Loop Verification Queue · Gate 1 Foundation
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
          Editorial Desk Review Queue
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          AI-extracted JSON drafts and URL-gated community submissions remain locked behind
          editorial review until verified for RA 10175 compliance and source accuracy.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Pending AI-Extracted Drafts ({drafts.length})
        </h2>
        <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {drafts.map((item) => (
            <div key={item.id} className="p-4 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">
                  {item.candidate_name}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{item.editorial_status}</span>
                <span aria-hidden="true">·</span>
                <span>{item.status_badge}</span>
              </div>
              <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {item.title}
              </p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.factual_summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          URL-Gated Community Submissions ({submissions.length})
        </h2>
        <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {submissions.map((sub) => (
            <div key={sub.id} className="p-4 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">
                  {sub.candidate_name}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{sub.status}</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">{sub.summary}</p>
              <p className="font-mono text-xs text-[var(--accent-blue)] truncate">
                Source: {sub.source_url}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
