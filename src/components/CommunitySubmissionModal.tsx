import { AlertCircle, CheckCircle2, Link2, ShieldAlert, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { isValidHttpsUrl, submitCommunityCorrection } from '../lib/api';
import type { Candidate, DossierSectionType } from '../types';

interface CommunitySubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidates: Candidate[];
  initialCandidateId?: string;
  initialSection?: DossierSectionType;
  initialClaimTitle?: string;
}

const SECTION_OPTIONS: Array<{ value: DossierSectionType; label: string }> = [
  { value: 'promise', label: 'Campaign Promise & Legislative Record' },
  { value: 'project', label: 'Active & Completed Project' },
  { value: 'audit_controversy', label: 'COA Audit, Court, or Clearance Record' },
  { value: 'challenger_record', label: 'Challenger Baseline / Credential' },
];

export function CommunitySubmissionModal({
  isOpen,
  onClose,
  candidates,
  initialCandidateId,
  initialSection = 'project',
  initialClaimTitle = '',
}: CommunitySubmissionModalProps) {
  const [candidateId, setCandidateId] = useState(
    initialCandidateId || candidates[0]?.id || ''
  );
  const [sectionType, setSectionType] = useState<DossierSectionType>(initialSection);
  const [targetClaimTitle, setTargetClaimTitle] = useState(initialClaimTitle);
  const [sourceUrl, setSourceUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCandidateId(initialCandidateId || candidates[0]?.id || '');
    setSectionType(initialSection);
    setTargetClaimTitle(initialClaimTitle);
    setError(null);
    setSuccessMsg(null);
  }, [isOpen, initialCandidateId, initialSection, initialClaimTitle, candidates]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmedUrl = sourceUrl.trim();
  const urlLooksValid = trimmedUrl.length > 0 && isValidHttpsUrl(trimmedUrl);
  const trimmedSummary = summary.trim();
  const remainingChars = 280 - summary.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!isValidHttpsUrl(trimmedUrl)) {
      setError(
        'Primary Source Required: Submissions without a valid public https:// source link cannot be accepted to keep all records verifiable.'
      );
      return;
    }

    if (!trimmedSummary || trimmedSummary.length > 280) {
      setError('Provide a neutral factual summary between 1 and 280 characters.');
      return;
    }

    setSubmitting(true);
    const res = await submitCommunityCorrection({
      candidate_id: candidateId || candidates[0]?.id || '',
      section_type: sectionType,
      target_claim_title: targetClaimTitle.trim() || undefined,
      summary: trimmedSummary,
      source_url: trimmedUrl,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Please provide a valid public https:// primary source URL.');
      return;
    }

    setSuccessMsg(
      'Submitted and archived via Wayback Machine. Your note is now queued for human Editorial Desk verification before public display.'
    );
    setSourceUrl('');
    setSummary('');
    setTargetClaimTitle('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="community-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)]">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Source-Verified Public Submission · No Star Ratings or Open Comments
            </p>
            <h2
              id="community-modal-title"
              className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]"
            >
              Submit Missing Record or Correction
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission modal"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--text-secondary)]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]" aria-hidden="true" />
          <p className="leading-relaxed">
            Every community note requires a verifiable <span className="font-mono text-[var(--text-primary)]">https://</span> public record link and a neutral summary under 280 characters. Approved entries are archived on Wayback Machine and published as{' '}
            <span className="font-semibold text-[var(--status-verified)]">
              Community-Submitted &amp; Editor-Verified
            </span>
            .
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="comm-candidate"
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              Candidate Dossier
            </label>
            <select
              id="comm-candidate"
              value={candidateId}
              onChange={(e) => setCandidateId(e.target.value)}
              className="mt-1.5 w-full min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
            >
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.office_sought})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="comm-section"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Dossier Section / Category
              </label>
              <select
                id="comm-section"
                value={sectionType}
                onChange={(e) => setSectionType(e.target.value as DossierSectionType)}
                className="mt-1.5 w-full min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
              >
                {SECTION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="comm-claim"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Specific Claim / Record Title
              </label>
              <input
                id="comm-claim"
                type="text"
                value={targetClaimTitle}
                onChange={(e) => setTargetClaimTitle(e.target.value)}
                placeholder="e.g., COA CY 2025 Audit Notice"
                className="mt-1.5 w-full min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="comm-url"
              className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
                Verifiable Public Primary Source URL (Mandatory)
              </span>
              <span
                className={`font-mono text-[11px] whitespace-nowrap ${
                  urlLooksValid
                    ? 'text-[var(--status-verified)]'
                    : trimmedUrl.length > 0
                    ? 'text-[var(--accent-red)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {urlLooksValid
                  ? 'Valid https:// URL'
                  : trimmedUrl.length > 0
                  ? 'Must start with https://'
                  : 'https:// required'}
              </span>
            </label>
            <input
              id="comm-url"
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://www.coa.gov.ph/reports/..."
              className="mt-1.5 w-full min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
            />
          </div>

          <div>
            <label
              htmlFor="comm-summary"
              className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              <span>Neutral Factual Summary (280-Char Max)</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  remainingChars < 25
                    ? 'text-[var(--accent-red)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {summary.length} / 280
              </span>
            </label>
            <textarea
              id="comm-summary"
              maxLength={280}
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="State only verifiable facts directly supported by the primary URL (no opinions or partisan labels)."
              className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[var(--accent-red)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--accent-red)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-[var(--status-verified)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--status-verified)]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] rounded-md bg-[var(--accent-blue)] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Archiving & Queuing...' : 'Submit for Editorial Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
