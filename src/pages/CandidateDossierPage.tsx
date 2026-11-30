import { ArrowLeft, CheckCircle2, ExternalLink, FilePlus2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CommunitySubmissionModal } from '../components/CommunitySubmissionModal';
import { getCandidateBySlug } from '../lib/api';
import { Link } from '../lib/router';
import type { ArchivedSource, Candidate } from '../types';

export function CandidateDossierPage({ slug }: { slug: string }) {
  const [data, setData] = useState<{ candidate: Candidate; sources: ArchivedSource[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getCandidateBySlug(slug).then((res) => {
      if (!active) return;
      setData(res);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-sm text-[var(--text-secondary)]">
        Loading candidate dossier record...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8">
        <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Candidate Dossier Not Found
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          No published record matches the slug <span className="font-mono">{slug}</span>.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-blue)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Ballot Finder</span>
        </Link>
      </div>
    );
  }

  const { candidate, sources } = data;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-blue)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Ballot Finder</span>
        </Link>

        <button
          type="button"
          onClick={() => setSubmissionModalOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] cursor-pointer"
        >
          <FilePlus2 className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
          <span>Submit Missing Record or Correction</span>
        </button>
      </div>

      <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
          <span className="font-mono tabular-nums text-[var(--text-primary)]">
            Ballot #{candidate.ballot_number}
          </span>
          <span aria-hidden="true">·</span>
          <span>{candidate.office_sought}</span>
          <span aria-hidden="true">·</span>
          <span>{candidate.party_or_coalition}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-medium text-[var(--status-verified)]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Verified by {candidate.verified_by_desk} — {candidate.last_verified_at}
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)]">
          {candidate.full_name}
        </h1>
        <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
          {candidate.ballot_name} · Template:{' '}
          {candidate.candidate_type === 'challenger'
            ? '2-Tier Challenger Accountability'
            : '4-Section Incumbent Dossier'}
        </p>

        <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Published Dossier Records ({candidate.dossier_items.length})
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Only records passing the Editorial Publish Lock (editorial_status = published) are
            included below.
          </p>

          <div className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
            {candidate.dossier_items.map((item) => (
              <article key={item.id} className="py-4 space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
                  <span className="font-medium text-[var(--text-primary)]">
                    {item.status_badge}
                  </span>
                  {item.community_verified && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[var(--status-verified)]">
                        Community-Submitted &amp; Editor-Verified
                      </span>
                    </>
                  )}
                  {item.suggested_context_tag && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[var(--accent-blue)]">
                        Context: {item.suggested_context_tag}
                      </span>
                    </>
                  )}
                  {item.record_date && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.record_date}</span>
                    </>
                  )}
                </div>
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.factual_summary}
                </p>
                {item.context_note && (
                  <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">Context Note: </span>
                    {item.context_note}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Primary Source Vault ({sources.length} Archived Citations)
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {sources.map((src) => (
              <li
                key={src.id}
                className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-2 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="font-medium text-[var(--text-primary)]">
                  {src.title} ({src.document_type})
                </span>
                <span className="flex items-center gap-3 font-mono">
                  <a
                    href={src.original_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent-blue)] hover:underline"
                  >
                    <span>Original</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <a
                    href={src.archive_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--status-verified)] hover:underline"
                  >
                    <span>Wayback Snapshot</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CommunitySubmissionModal
        isOpen={submissionModalOpen}
        onClose={() => setSubmissionModalOpen(false)}
        candidates={[candidate]}
        initialCandidateId={candidate.id}
      />
    </div>
  );
}
