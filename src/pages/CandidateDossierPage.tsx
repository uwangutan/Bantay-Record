import {
  AlertCircle,
  ArrowDownRight,
  ArrowLeft,
  Archive,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCheck2,
  FilePlus2,
  HelpCircle,
  Loader2,
  Mail,
  Pin,
  RotateCcw,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CommunitySubmissionModal } from '../components/CommunitySubmissionModal';
import { explainCivicTerm, getCandidateBySlug, resolveWaybackUrl } from '../lib/api';
import {
  buildCandidateTermTimeline,
  getCandidateElectionMeta,
  isCandidateCampaignActive,
} from '../lib/electionCycle';
import { Link } from '../lib/router';
import type {
  ArchivedSource,
  Candidate,
  ChallengerTierRecord,
  DossierItem,
  DossierSectionType,
  DossierStatusBadge,
} from '../types';

function StatusMarker({ badge }: { badge: DossierStatusBadge }) {
  const toneClass = (() => {
    switch (badge) {
      case 'Completed':
      case 'Cleared':
        return 'border-[var(--status-verified)] text-[var(--status-verified)]';
      case 'COA Flagged':
      case 'Under Investigation':
      case 'Unfulfilled':
        return 'border-[var(--accent-red)] text-[var(--accent-red)]';
      case 'Stalled':
        return 'border-[var(--accent-gold)] text-[var(--text-primary)]';
      case 'In Progress':
      case 'Candidate-Submitted':
      default:
        return 'border-[var(--accent-blue)] text-[var(--accent-blue)]';
    }
  })();

  return (
    <span
      className={`inline-flex items-center rounded border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${toneClass}`}
    >
      {badge}
    </span>
  );
}

function getTimelineSectionLabel(sectionType: DossierSectionType): string {
  switch (sectionType) {
    case 'promise':
      return 'Promise / Bill';
    case 'project':
      return 'Project / Enacted Law';
    case 'audit_controversy':
      return 'Audit & Legal';
    case 'challenger_record':
      return 'Platform / Executive Record';
  }
}

function DossierRecordRow({
  item,
  isPrimaryLive = true,
  onFlagCorrection,
}: {
  item: DossierItem;
  isPrimaryLive?: boolean;
  onFlagCorrection: (section: DossierSectionType, title: string) => void;
}) {
  const [simplified, setSimplified] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const handleToggleSummary = async () => {
    if (showSummary) {
      setShowSummary(false);
      return;
    }
    setShowSummary(true);
    if (!simplified) {
      setLoadingSummary(true);
      try {
        const res = await explainCivicTerm({
          text: item.factual_summary,
          context: `${item.title} (${item.status_badge})`,
          mode: 'incident',
        });
        setSimplified(res.explanation);
      } catch {
        setSimplified(item.factual_summary);
      } finally {
        setLoadingSummary(false);
      }
    }
  };

  return (
    <article id={`item-${item.id}`} className="scroll-mt-24 py-6 space-y-3.5 first:pt-2 last:pb-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
          <StatusMarker badge={item.status_badge} />
          {item.community_verified && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--status-verified)]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Community-Verified
              </span>
            </>
          )}
          {item.suggested_context_tag && (
            <>
              <span aria-hidden="true">·</span>
              <Link
                to="/charter"
                className="inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-blue)] hover:border-[var(--accent-blue)]"
              >
                {item.suggested_context_tag}
              </Link>
            </>
          )}
          {item.record_date && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-xs tabular-nums">
                Occurred: {item.record_date}
              </span>
            </>
          )}
          {(item.updated_at || item.verified_at) && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-xs tabular-nums">
                Edited: {(item.updated_at ?? item.verified_at ?? '').slice(0, 10)}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onFlagCorrection(item.section_type, item.title)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] cursor-pointer"
        >
          <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Submit Correction</span>
        </button>
      </div>

      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">{item.title}</h3>

      {(item.budget_php || item.timeline) && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-[var(--text-secondary)] tabular-nums">
          {item.budget_php && (
            <span>
              Allocated Budget:{' '}
              <strong className="font-mono font-semibold text-[var(--text-primary)]">
                {item.budget_php}
              </strong>
            </span>
          )}
          {item.timeline && (
            <span>
              Timeline:{' '}
              <strong className="font-mono font-semibold text-[var(--text-primary)]">
                {item.timeline}
              </strong>
            </span>
          )}
        </div>
      )}

      <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
        {item.factual_summary}
      </p>

      {/* Incident Plain-Language AI Summary Feature */}
      <div className="pt-0.5">
        <button
          type="button"
          onClick={handleToggleSummary}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded text-sm font-semibold text-[var(--accent-blue)] hover:underline cursor-pointer"
          aria-expanded={showSummary}
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
          <span>{showSummary ? 'Hide Plain Summary' : 'Explain in Simple Terms'}</span>
          {loadingSummary && <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-blue)]" aria-hidden="true" />}
        </button>

        {showSummary && (
          <div className="mt-2.5 max-w-2xl rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 text-sm leading-relaxed space-y-1.5 animate-in fade-in duration-150">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
              <span>Plain Language Summary</span>
            </div>
            <p className="text-[var(--text-secondary)]">
              {loadingSummary ? 'Generating concise, plain-language summary...' : simplified}
            </p>
            {!loadingSummary && (
              <p className="border-t border-[var(--border-hairline)] pt-2 text-xs text-[var(--text-secondary)]">
                Informational summary only—please read the linked Primary Source above and verify
                official documents directly.
              </p>
            )}
          </div>
        )}
      </div>

      {item.context_note && (
        <div className="max-w-2xl rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">Context Note: </span>
          {item.context_note}
        </div>
      )}

      {item.official_response && (
        <div className="max-w-2xl rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-blue)]">
              <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />
              Official Response Channel
            </span>
            <span className="font-mono text-xs tabular-nums text-[var(--status-verified)]">
              {item.official_response.verified_within_48h
                ? `Reviewed within 48h · ${item.official_response.submitted_at}`
                : item.official_response.submitted_at}
            </span>
          </div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {item.official_response.submitted_by} — {item.official_response.role_or_counsel}
          </p>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {item.official_response.summary}
          </p>
          {(item.official_response.clearance_document_url ||
            item.official_response.archive_url) && (
            <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs">
              {item.official_response.clearance_document_url && (
                <a
                  href={item.official_response.clearance_document_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--accent-blue)] hover:underline"
                >
                  <span>Clearance Document</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {item.official_response.archive_url && (
                <a
                  href={item.official_response.archive_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--status-verified)] hover:underline"
                >
                  <span>Wayback Snapshot</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
        {isPrimaryLive ? (
          <a
            href={item.source_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-[var(--accent-blue)] hover:underline"
          >
            <span>Primary Source</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <a
            href={resolveWaybackUrl(item.archive_url, item.source_url)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-[var(--accent-gold)] hover:underline"
          >
            <span>Primary Source (Offline — View Archive)</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
        <a
          href={resolveWaybackUrl(item.archive_url, item.source_url)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-[var(--status-verified)] hover:underline"
        >
          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Wayback Snapshot</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <a
          href={`#vault-${item.source_id}`}
          className="inline-flex items-center gap-1 font-mono text-[var(--text-primary)] hover:text-[var(--accent-blue)] hover:underline"
        >
          <span>Source Vault</span>
        </a>
        {(item.editor_pen_name || item.verified_by) && (
          <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
            <span aria-hidden="true">·</span>
            <span>
              Editor:{' '}
              <strong className="font-medium text-[var(--text-primary)]">
                {item.editor_pen_name || item.verified_by}
              </strong>
            </span>
          </span>
        )}
        {(item.reviewer_pen_name || item.reviewed_by) && (
          <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
            <span aria-hidden="true">·</span>
            <span>
              Reviewed by:{' '}
              <strong className="font-medium text-[var(--status-verified)]">
                {item.reviewer_pen_name || item.reviewed_by}
              </strong>
            </span>
          </span>
        )}
      </div>
    </article>
  );
}

function ChallengerRecordRow({ record }: { record: ChallengerTierRecord }) {
  const isVerifiedAffiliation = record.verification_status === 'Verified Affiliation';
  const isBaseline = record.verification_status === 'Public-Record Baseline';

  return (
    <article
      id={`challenger-${record.id}`}
      className="scroll-mt-24 py-5 space-y-2.5 first:pt-2 last:pb-2"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
        <span className="font-mono font-semibold text-[var(--text-secondary)]">
          {record.category}
        </span>
        <span aria-hidden="true">·</span>
        {isVerifiedAffiliation ? (
          <span className="inline-flex items-center gap-1 rounded border border-[var(--status-verified)] bg-[var(--bg-primary)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-verified)]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Verified Affiliation — {record.verified_affiliation_org}
          </span>
        ) : isBaseline ? (
          <span className="inline-flex items-center gap-1 rounded border border-[var(--accent-blue)] bg-[var(--bg-primary)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-blue)]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Public-Record Baseline
          </span>
        ) : (
          <span className="inline-flex items-center rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
            Candidate-Submitted Platform / Bio
          </span>
        )}
      </div>

      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
        {record.label}
      </h3>
      <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
        {record.summary}
      </p>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-0.5 font-mono text-xs sm:text-sm">
        <a
          href={record.source_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[var(--accent-blue)] hover:underline"
        >
          <span>Original Registry</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <a
          href={resolveWaybackUrl(record.archive_url, record.source_url)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[var(--status-verified)] hover:underline"
        >
          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Wayback Snapshot</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

function ShareSummaryCardModal({
  isOpen,
  onClose,
  candidate,
  primarySourceUrl,
}: {
  isOpen: boolean;
  onClose: () => void;
  candidate: Candidate;
  primarySourceUrl: string;
}) {
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);
    setCopiedLink(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pageUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/candidate/${candidate.slug}`
      : `https://bantayrecord.ph/candidate/${candidate.slug}`;

  const appliedContextTags = Array.from(
    new Set(
      candidate.dossier_items
        .map((i) => i.suggested_context_tag)
        .filter((t): t is string => Boolean(t))
    )
  );
  const officialResponseCount = candidate.dossier_items.filter((i) =>
    Boolean(i.official_response)
  ).length;
  const electionMeta = getCandidateElectionMeta(candidate);

  const summaryBlock =
    candidate.candidate_type === 'incumbent'
      ? [
          `BANTAYRECORD — PUBLIC RECORD NUTRITION LABEL`,
          `${candidate.full_name} (${candidate.ballot_name})`,
          `Office: ${candidate.office_sought} · ${candidate.party_or_coalition}`,
          `Election: ${electionMeta.electionLabel}`,
          electionMeta.shortPositions,
          `Promises Completed: ${candidate.summary_metrics.promises_completed}/${candidate.summary_metrics.promises_total}`,
          `Projects: ${candidate.summary_metrics.projects_completed} completed, ${candidate.summary_metrics.projects_active} active`,
          `Active COA Audit Flags: ${candidate.summary_metrics.coa_flags_count}`,
          appliedContextTags.length > 0
            ? `Context Tags: ${appliedContextTags.join(', ')}`
            : null,
          officialResponseCount > 0
            ? `Official Responses on File: ${officialResponseCount}`
            : null,
          `Verified by ${candidate.verified_by_desk} — ${candidate.last_verified_at}`,
          `Dossier: ${pageUrl}`,
          `Primary Source: ${primarySourceUrl}`,
        ]
          .filter(Boolean)
          .join('\n')
      : [
          `BANTAYRECORD — CHALLENGER PUBLIC RECORD`,
          `${candidate.full_name} (${candidate.ballot_name})`,
          `Office: ${candidate.office_sought} · ${candidate.party_or_coalition}`,
          `Election: ${electionMeta.electionLabel}`,
          electionMeta.shortPositions,
          `Public Registries: ${
            candidate.challenger_records?.filter((r) => r.tier === 1).length ?? 0
          } verified`,
          `Verified by ${candidate.verified_by_desk} — ${candidate.last_verified_at}`,
          `Dossier: ${pageUrl}`,
          `Primary Source: ${primarySourceUrl}`,
        ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryBlock);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-card-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] space-y-4">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Low-Bandwidth Preview for Messenger, Viber &amp; Group Chats
            </p>
            <h2
              id="summary-card-modal-title"
              className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]"
            >
              Shareable Public Record Summary Card
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close summary card modal"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Rendered Lightweight Civic Card (surface contrast, single elevation) */}
        <div className="rounded-md bg-[var(--bg-primary)] p-5 space-y-3">
          <div className="grid h-1 w-full grid-cols-3" aria-hidden="true">
            <div className="bg-[var(--accent-blue)]" />
            <div className="bg-[var(--accent-gold)]" />
            <div className="bg-[var(--accent-red)]" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              BantayRecord · Ballot #{candidate.ballot_number}
            </span>
            <span className="font-medium text-[var(--status-verified)]">
              Verified {candidate.last_verified_at}
            </span>
          </div>
          <div>
            <p className="font-display text-lg font-bold text-[var(--text-primary)]">
              {candidate.full_name}
            </p>
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              {candidate.office_sought} · {candidate.party_or_coalition}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {electionMeta.shortLabel}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 border-y border-[var(--border-hairline)] py-3 text-xs tabular-nums">
            {candidate.candidate_type === 'incumbent' ? (
              <>
                <div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Promises</p>
                  <p className="font-mono font-bold text-[var(--text-primary)]">
                    {candidate.summary_metrics.promises_completed}/
                    {candidate.summary_metrics.promises_total}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Projects Done</p>
                  <p className="font-mono font-bold text-[var(--text-primary)]">
                    {candidate.summary_metrics.projects_completed}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--text-secondary)]">COA Flags</p>
                  <p
                    className={`font-mono font-bold ${
                      candidate.summary_metrics.coa_flags_count > 0
                        ? 'text-[var(--accent-red)]'
                        : 'text-[var(--status-verified)]'
                    }`}
                  >
                    {candidate.summary_metrics.coa_flags_count}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Profile</p>
                  <p className="font-mono font-bold text-[var(--text-primary)]">Challenger</p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--text-secondary)]">Public Registries</p>
                  <p className="font-mono font-bold text-[var(--text-primary)]">
                    {candidate.challenger_records?.filter((r) => r.tier === 1).length ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--text-secondary)]">COA Audits</p>
                  <p className="font-mono font-bold text-[var(--text-secondary)]">N/A</p>
                </div>
              </>
            )}
          </div>

          {(appliedContextTags.length > 0 || officialResponseCount > 0) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-secondary)]">
              {appliedContextTags.length > 0 && (
                <span>
                  <strong className="text-[var(--text-primary)]">Context Tags:</strong>{' '}
                  {appliedContextTags.join(', ')}
                </span>
              )}
              {officialResponseCount > 0 && (
                <span className="font-semibold text-[var(--accent-blue)]">
                  {officialResponseCount} Official Response on file
                </span>
              )}
            </div>
          )}

          <p className="truncate font-mono text-[11px] text-[var(--accent-blue)]">
            Source: {primarySourceUrl}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)] whitespace-nowrap cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--status-verified)]" aria-hidden="true" />
                <span>Copied Dossier Link</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Dossier URL</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[var(--accent-blue)] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied for Messenger / Viber</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Summary Card Text</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CandidateDossierPage({ slug }: { slug: string }) {
  const [data, setData] = useState<{ candidate: Candidate; sources: ArchivedSource[] } | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);
  const [modalInitialSection, setModalInitialSection] =
    useState<DossierSectionType>('project');
  const [modalInitialTitle, setModalInitialTitle] = useState('');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [promiseStatusFilter, setPromiseStatusFilter] = useState<
    'all' | 'Completed' | 'In Progress' | 'Stalled' | 'Unfulfilled'
  >('all');
  const [projectStatusFilter, setProjectStatusFilter] = useState<
    'all' | 'Completed' | 'In Progress' | 'Stalled'
  >('all');
  const [timelineTypeFilter, setTimelineTypeFilter] = useState<
    'all' | 'promise' | 'project' | 'audit_controversy' | 'challenger_record' | 'registry'
  >('all');
  const [showEmptyTimelineTerms, setShowEmptyTimelineTerms] = useState(true);

  const loadDossier = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCandidateBySlug(slug);
      setData(res);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to load candidate dossier from database.'
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    setPromiseStatusFilter('all');
    setProjectStatusFilter('all');
    setTimelineTypeFilter('all');
    setShowEmptyTimelineTerms(true);
    loadDossier();
  }, [loadDossier]);

  const termTimelineGroups = useMemo(() => {
    if (!data) return [];
    return buildCandidateTermTimeline(data.candidate);
  }, [data]);

  const openCorrectionFor = (section: DossierSectionType, title = '') => {
    setModalInitialSection(section);
    setModalInitialTitle(title);
    setSubmissionModalOpen(true);
  };

  const vaultEntries = useMemo(() => {
    if (!data) return [];
    const map = new Map<
      string,
      {
        id: string;
        title: string;
        publisher: string;
        documentType: string;
        publishedDate: string;
        originalUrl: string;
        archiveUrl: string;
        isPrimaryLive: boolean;
      }
    >();

    for (const s of data.sources) {
      map.set(s.original_url, {
        id: s.id,
        title: s.title,
        publisher: s.publisher,
        documentType: s.document_type,
        publishedDate: s.published_date,
        originalUrl: s.original_url,
        archiveUrl: s.archive_url,
        isPrimaryLive: s.is_primary_live,
      });
    }

    for (const item of data.candidate.dossier_items) {
      if (!map.has(item.source_url)) {
        let host = 'Primary Record';
        try {
          host = new URL(item.source_url).hostname;
        } catch {
          host = 'Primary Record';
        }
        map.set(item.source_url, {
          id: item.source_id,
          title: item.title,
          publisher: host,
          documentType: 'Archived Citation',
          publishedDate: item.record_date || item.verified_at || data.candidate.last_verified_at,
          originalUrl: item.source_url,
          archiveUrl: resolveWaybackUrl(item.archive_url, item.source_url),
          isPrimaryLive: true,
        });
      }
    }

    for (const cr of data.candidate.challenger_records ?? []) {
      if (!map.has(cr.source_url)) {
        map.set(cr.source_url, {
          id: cr.id,
          title: cr.label,
          publisher: cr.category,
          documentType: 'Registry Record',
          publishedDate: data.candidate.last_verified_at,
          originalUrl: cr.source_url,
          archiveUrl: resolveWaybackUrl(cr.archive_url, cr.source_url),
          isPrimaryLive: true,
        });
      }
    }

    return Array.from(map.values());
  }, [data]);

  if (loading) {
    return (
      <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-sm text-[var(--text-secondary)]">
        Loading standardized candidate dossier...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col gap-3 rounded-md border border-[var(--accent-red)] bg-[var(--bg-surface)] p-6 text-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-red)]"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-[var(--text-primary)]">
              Failed to load candidate dossier
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{error}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadDossier}
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-blue)] cursor-pointer sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retry</span>
        </button>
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
          No published record matches <span className="font-mono">{slug}</span>.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-blue)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Return to Ballot Finder</span>
        </Link>
      </div>
    );
  }

  const { candidate } = data;
  const isChallenger = candidate.candidate_type === 'challenger';
  const electionMeta = getCandidateElectionMeta(candidate);

  const promises = candidate.dossier_items.filter((i) => i.section_type === 'promise');
  const projects = candidate.dossier_items.filter((i) => i.section_type === 'project');
  const audits = candidate.dossier_items.filter((i) => i.section_type === 'audit_controversy');
  const challengerItems = candidate.dossier_items.filter(
    (i) => i.section_type === 'challenger_record'
  );

  const completedPromises = promises.filter((i) => i.status_badge === 'Completed');
  const inProgressPromises = promises.filter((i) => i.status_badge === 'In Progress');
  const stalledPromises = promises.filter((i) => i.status_badge === 'Stalled');
  const unfulfilledPromises = promises.filter((i) => i.status_badge === 'Unfulfilled');
  const filteredPromises =
    promiseStatusFilter === 'all'
      ? promises
      : promises.filter((i) => i.status_badge === promiseStatusFilter);

  const completedProjects = projects.filter((i) => i.status_badge === 'Completed');
  const activeProjects = projects.filter((i) => i.status_badge === 'In Progress');
  const stalledProjects = projects.filter((i) => i.status_badge === 'Stalled');
  const filteredProjects =
    projectStatusFilter === 'all'
      ? projects
      : projects.filter((i) => i.status_badge === projectStatusFilter);

  const tier1Records = (candidate.challenger_records ?? []).filter((r) => r.tier === 1);
  const tier2Records = (candidate.challenger_records ?? []).filter((r) => r.tier === 2);

  const jurisdictionText =
    candidate.scope === 'national'
      ? 'National Ballot'
      : [candidate.city_municipality, candidate.congressional_district, candidate.province]
          .filter(Boolean)
          .join(' · ');

  const isItemPrimaryLive = (item: DossierItem): boolean => {
    const matched = data.sources.find(
      (s) => s.id === item.source_id || s.original_url === item.source_url
    );
    return matched ? matched.is_primary_live : true;
  };

  const primaryVaultUrl =
    vaultEntries[0]?.originalUrl || 'https://www.comelec.gov.ph';

  const visibleTimelineRows = termTimelineGroups
    .map((group) => {
      const visibleItems = group.items.filter((item) => {
        if (timelineTypeFilter === 'all') return true;
        if (timelineTypeFilter === 'registry') return false;
        return item.section_type === timelineTypeFilter;
      });
      const visibleRegistries = group.challengerRecords.filter(() => {
        return timelineTypeFilter === 'all' || timelineTypeFilter === 'registry';
      });
      return { group, visibleItems, visibleRegistries };
    })
    .filter(({ visibleItems, visibleRegistries }) => {
      if (showEmptyTimelineTerms) return true;
      return visibleItems.length > 0 || visibleRegistries.length > 0;
    });

  return (
    <div className="space-y-10">
      {/* Top Action & Breadcrumb Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--accent-blue)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Ballot Finder</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/compare"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)]"
          >
            <span>Compare Seat</span>
          </Link>

          <Link
            to="/guide#dossier-headers"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--text-primary)]"
          >
            <HelpCircle className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
            <span>User Guide</span>
          </Link>

          <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] cursor-pointer"
          >
            <Share2 className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
            <span>Share Summary</span>
          </button>

          <button
            type="button"
            onClick={() =>
              openCorrectionFor(isChallenger ? 'challenger_record' : 'project', '')
            }
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-[var(--accent-blue)] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Submit Correction</span>
          </button>
        </div>
      </div>

      {/* Standardized Politician Identity & Nutrition Label Header */}
      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[var(--text-secondary)]">
          <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
            Ballot #{candidate.ballot_number}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[var(--text-primary)]">{candidate.office_sought}</span>
          <span aria-hidden="true">·</span>
          <span>{jurisdictionText}</span>
          <span aria-hidden="true">·</span>
          <span>{candidate.party_or_coalition}</span>
          {isCandidateCampaignActive(candidate) && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                <Pin className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                Pinned
              </span>
            </>
          )}
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {candidate.full_name}
            </h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {isChallenger
                ? 'Challenger Registry & Platform Dossier'
                : 'Public Office Record Dossier'}
              <span aria-hidden="true"> · </span>
              <span className="font-medium text-[var(--text-primary)]">
                {electionMeta.electionLabel}
              </span>
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded border border-[var(--status-verified)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--status-verified)] whitespace-nowrap self-start md:self-auto">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Verified {candidate.last_verified_at}
            </span>
          </div>
        </div>

        {electionMeta.recentPositions.length > 0 && (
          <div className="border-t border-[var(--border-hairline)] pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Recent Government Positions Held
              </h2>
              <a
                href="#section-timeline"
                className="text-xs font-semibold text-[var(--accent-blue)] hover:underline whitespace-nowrap"
              >
                Jump to Position &amp; Term Timeline &darr;
              </a>
            </div>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {electionMeta.recentPositions.map((pos) => (
                <div key={`${pos.role}-${pos.period}`} className="space-y-0.5">
                  <dt className="text-sm font-semibold text-[var(--text-primary)]">{pos.role}</dt>
                  <dd className="text-sm text-[var(--text-secondary)] tabular-nums">
                    {pos.period}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* 4-Column Nutrition Label Summary Strip */}
        <div className="grid grid-cols-1 gap-6 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {!isChallenger ? (
            <>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[var(--text-secondary)]">
                  01. Promises
                </p>
                <p className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)]">
                  {completedPromises.length} / {promises.length} completed
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
                  <a
                    href="#section-promises"
                    onClick={() => setPromiseStatusFilter('Completed')}
                    className="text-[var(--status-verified)] hover:underline"
                  >
                    Completed ({completedPromises.length}) &rarr;
                  </a>
                  <a
                    href="#section-promises"
                    onClick={() => setPromiseStatusFilter('all')}
                    className="text-[var(--accent-blue)] hover:underline"
                  >
                    All ({promises.length}) &rarr;
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-[var(--text-secondary)]">
                  02. Projects
                </p>
                <p className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)]">
                  {completedProjects.length} done · {activeProjects.length} active
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
                  <a
                    href="#section-projects"
                    onClick={() => setProjectStatusFilter('Completed')}
                    className="text-[var(--status-verified)] hover:underline"
                  >
                    Done ({completedProjects.length}) &rarr;
                  </a>
                  <a
                    href="#section-projects"
                    onClick={() => setProjectStatusFilter('In Progress')}
                    className="text-[var(--accent-blue)] hover:underline"
                  >
                    Active ({activeProjects.length}) &rarr;
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-[var(--text-secondary)]">
                  03. COA Audits &amp; Legal
                </p>
                <p
                  className={`font-display text-xl font-bold tabular-nums ${
                    candidate.summary_metrics.coa_flags_count > 0
                      ? 'text-[var(--accent-red)]'
                      : 'text-[var(--status-verified)]'
                  }`}
                >
                  {candidate.summary_metrics.coa_flags_count}{' '}
                  {candidate.summary_metrics.coa_flags_count === 1
                    ? 'Active COA Flag'
                    : 'Active COA Flags'}
                </p>
                <div className="text-sm font-semibold">
                  <a href="#section-audits" className="text-[var(--accent-blue)] hover:underline">
                    View records ({audits.length}) &rarr;
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-[var(--text-secondary)]">
                  04. Source Vault
                </p>
                <p className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)]">
                  {vaultEntries.length}{' '}
                  {vaultEntries.length === 1 ? 'Citation' : 'Citations'}
                </p>
                <div className="text-sm font-semibold">
                  <a href="#section-vault" className="text-[var(--accent-blue)] hover:underline">
                    Open Vault &rarr;
                  </a>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-[var(--text-secondary)]">Evaluation Standard</p>
                <p className="font-display text-xl font-bold text-[var(--text-primary)]">
                  Registry + Platform
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-[var(--text-secondary)]">Public Registries</p>
                <p className="font-display text-xl font-bold tabular-nums text-[var(--accent-blue)]">
                  {tier1Records.length}
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-[var(--text-secondary)]">Verified Affiliations</p>
                <p className="font-display text-xl font-bold tabular-nums text-[var(--status-verified)]">
                  {
                    tier2Records.filter(
                      (r) => r.verification_status === 'Verified Affiliation'
                    ).length
                  }
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-[var(--text-secondary)]">Primary Citations</p>
                <p className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)]">
                  {vaultEntries.length}
                </p>
              </div>
            </>
          )}
        </div>

        <p className="border-t border-[var(--border-hairline)] pt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          <strong className="font-semibold text-[var(--text-primary)]">Note to Voters:</strong>{' '}
          These summaries highlight verified records to help inform your vote, but they are not
          exhaustive and can be imperfect as filings evolve. Always check the linked primary sources
          and research candidates independently.
        </p>

        <nav
          aria-label="Dossier sections"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--border-hairline)] pt-5 text-sm font-semibold"
        >
          <a
            href="#section-timeline"
            className="text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
          >
            00. Term Timeline ({termTimelineGroups.length})
          </a>
          {!isChallenger ? (
            <>
              <a
                href="#section-promises"
                className="text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
              >
                01. Promises ({promises.length})
              </a>
              <a
                href="#section-projects"
                className="text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
              >
                02. Projects ({projects.length})
              </a>
              <a
                href="#section-audits"
                className="text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
              >
                03. Audits &amp; Legal ({audits.length})
              </a>
              <a
                href="#section-vault"
                className="text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
              >
                04. Source Vault ({vaultEntries.length})
              </a>
            </>
          ) : (
            <>
              <a
                href="#tier-1-baseline"
                className="text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
              >
                01. Public Registries ({tier1Records.length})
              </a>
              <a
                href="#tier-2-platform"
                className="text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
              >
                02. Platform &amp; Affiliations (
                {tier2Records.length + challengerItems.length})
              </a>
              <a
                href="#section-audits"
                className="text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
              >
                03. Legal &amp; Audit Checks ({audits.length})
              </a>
              <a
                href="#section-vault"
                className="text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
              >
                04. Source Vault ({vaultEntries.length})
              </a>
            </>
          )}
        </nav>
      </section>

      {/* 00. CAREER & TERM ACCOUNTABILITY TIMELINE */}
      <section
        id="section-timeline"
        className="scroll-mt-24 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
      >
        <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              00. Position &amp; Term Accountability Timeline
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
              Chronological record organized by positions held and terms completed, with promises,
              enacted laws, public projects, and audits grouped underneath each term.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <div
              role="group"
              aria-label="Filter timeline records by category"
              className="flex flex-wrap items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-1"
            >
              {(isChallenger
                ? ([
                    { key: 'all', label: 'All Records' },
                    { key: 'challenger_record', label: 'Platform & Executive' },
                    { key: 'registry', label: 'Public Registries' },
                    { key: 'audit_controversy', label: 'Audits & Legal' },
                  ] as const)
                : ([
                    { key: 'all', label: 'All Records' },
                    { key: 'promise', label: 'Promises & Bills' },
                    { key: 'project', label: 'Projects & Laws' },
                    { key: 'audit_controversy', label: 'Audits & Legal' },
                  ] as const)
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={timelineTypeFilter === tab.key}
                  onClick={() => setTimelineTypeFilter(tab.key)}
                  className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    timelineTypeFilter === tab.key
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-blue)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {termTimelineGroups.some(
              (g) => g.items.length === 0 && g.challengerRecords.length === 0
            ) && (
              <button
                type="button"
                onClick={() => setShowEmptyTimelineTerms((prev) => !prev)}
                className="min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-blue)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showEmptyTimelineTerms ? 'Hide Empty Terms' : 'Show All Terms'}
              </button>
            )}
          </div>
        </div>

        {visibleTimelineRows.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-4 text-xs text-[var(--text-secondary)]">
            <span>No timeline terms have records matching the current filter.</span>
            <button
              type="button"
              onClick={() => {
                setTimelineTypeFilter('all');
                setShowEmptyTimelineTerms(true);
              }}
              className="font-semibold text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset Timeline Filter
            </button>
          </div>
        ) : (
        <div className="divide-y divide-[var(--border-hairline)]">
          {visibleTimelineRows
            .map(({ group, visibleItems, visibleRegistries }) => {
              const promiseCount = group.items.filter((i) => i.section_type === 'promise').length;
              const projectCount = group.items.filter((i) => i.section_type === 'project').length;
              const auditCount = group.items.filter(
                (i) => i.section_type === 'audit_controversy'
              ).length;
              const otherCount =
                group.items.filter((i) => i.section_type === 'challenger_record').length +
                group.challengerRecords.length;

              const countParts = [
                promiseCount > 0
                  ? `${promiseCount} ${promiseCount === 1 ? 'promise/bill' : 'promises/bills'}`
                  : null,
                projectCount > 0
                  ? `${projectCount} ${projectCount === 1 ? 'project/law' : 'projects/laws'}`
                  : null,
                auditCount > 0
                  ? `${auditCount} ${auditCount === 1 ? 'audit/legal' : 'audits/legal'}`
                  : null,
                otherCount > 0
                  ? `${otherCount} ${otherCount === 1 ? 'registry/record' : 'registries/records'}`
                  : null,
              ].filter(Boolean);

              return (
                <div
                  key={group.term.id}
                  id={`term-${group.term.id}`}
                  className="scroll-mt-24 grid grid-cols-1 gap-6 py-6 first:pt-2 last:pb-2 lg:grid-cols-[17.5rem_1fr]"
                >
                  <div className="space-y-1.5">
                    <p className="font-mono text-xs font-semibold tabular-nums text-[var(--accent-blue)]">
                      {group.term.period}
                    </p>
                    <h3 className="font-display text-lg font-bold leading-snug text-[var(--text-primary)]">
                      {group.term.role}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {group.term.institution}
                      <span aria-hidden="true"> · </span>
                      <span className="font-medium text-[var(--text-primary)]">
                        {group.term.termStatus}
                      </span>
                    </p>
                    <p className="pt-1 font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                      {countParts.length > 0
                        ? countParts.join(' · ')
                        : 'No digitized records filed yet'}
                    </p>
                  </div>

                  <div className="min-w-0">
                    {visibleItems.length === 0 && visibleRegistries.length === 0 ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                        <span>
                          {group.items.length === 0 && group.challengerRecords.length === 0
                            ? 'No itemized promises, projects, or audit findings have been indexed under this term yet.'
                            : 'No records under this term match the selected category filter.'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            openCorrectionFor(
                              isChallenger ? 'challenger_record' : 'project',
                              `${group.term.role} (${group.term.period})`
                            )
                          }
                          className="font-semibold text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          + Submit Cited Record
                        </button>
                      </div>
                    ) : (
                      <div className="divide-y divide-[var(--border-hairline)]">
                        {visibleItems.map((item) => {
                          const editedDate = (item.updated_at ?? item.verified_at ?? '').slice(
                            0,
                            10
                          );
                          const editorName = item.editor_pen_name || item.verified_by;
                          const primaryLive = isItemPrimaryLive(item);

                          return (
                            <article key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-[var(--text-secondary)]">
                                <StatusMarker badge={item.status_badge} />
                                <span aria-hidden="true">·</span>
                                <span className="font-medium text-[var(--text-primary)]">
                                  {getTimelineSectionLabel(item.section_type)}
                                </span>
                                {item.record_date && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono tabular-nums">
                                      Occurred: {item.record_date}
                                    </span>
                                  </>
                                )}
                                {editedDate && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono tabular-nums">
                                      Edited: {editedDate}
                                    </span>
                                  </>
                                )}
                                {editorName && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      Editor:{' '}
                                      <strong className="font-medium text-[var(--text-primary)]">
                                        {editorName}
                                      </strong>
                                    </span>
                                  </>
                                )}
                                {(item.reviewer_pen_name || item.reviewed_by) && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      Reviewed by:{' '}
                                      <strong className="font-medium text-[var(--status-verified)]">
                                        {item.reviewer_pen_name || item.reviewed_by}
                                      </strong>
                                    </span>
                                  </>
                                )}
                              </div>

                              <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                                {item.title}
                              </h4>

                              {(item.budget_php || item.timeline) && (
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)] tabular-nums">
                                  {item.budget_php && (
                                    <span>
                                      Allocated Budget:{' '}
                                      <strong className="font-mono font-semibold text-[var(--text-primary)]">
                                        {item.budget_php}
                                      </strong>
                                    </span>
                                  )}
                                  {item.timeline && (
                                    <span>
                                      Timeline:{' '}
                                      <strong className="font-mono font-semibold text-[var(--text-primary)]">
                                        {item.timeline}
                                      </strong>
                                    </span>
                                  )}
                                </div>
                              )}

                              <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                                {item.factual_summary}
                              </p>

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs">
                                <a
                                  href={
                                    primaryLive
                                      ? item.source_url
                                      : resolveWaybackUrl(item.archive_url, item.source_url)
                                  }
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-mono text-[var(--accent-blue)] hover:underline whitespace-nowrap"
                                >
                                  <span>{primaryLive ? 'Primary Source' : 'Archived Source'}</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                                <a
                                  href={resolveWaybackUrl(item.archive_url, item.source_url)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-mono text-[var(--status-verified)] hover:underline whitespace-nowrap"
                                >
                                  <Archive className="h-3 w-3" aria-hidden="true" />
                                  <span>Wayback</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                                <a
                                  href={`#item-${item.id}`}
                                  className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:text-[var(--accent-blue)] hover:underline whitespace-nowrap"
                                >
                                  <span>Full Record Details</span>
                                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                                {item.official_response && (
                                  <span className="font-semibold text-[var(--accent-blue)]">
                                    · Official Response on File
                                  </span>
                                )}
                              </div>
                            </article>
                          );
                        })}

                        {visibleRegistries.map((rec) => (
                          <article key={rec.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-secondary)]">
                              <span
                                className={`font-semibold ${
                                  rec.verification_status === 'Verified Affiliation'
                                    ? 'text-[var(--status-verified)]'
                                    : rec.verification_status === 'Public-Record Baseline'
                                      ? 'text-[var(--accent-blue)]'
                                      : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {rec.verification_status}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">{rec.category}</span>
                            </div>

                            <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                              {rec.label}
                            </h4>

                            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                              {rec.summary}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs">
                              <a
                                href={rec.source_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-[var(--accent-blue)] hover:underline whitespace-nowrap"
                              >
                                <span>Original Registry</span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                              <a
                                href={resolveWaybackUrl(rec.archive_url, rec.source_url)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-[var(--status-verified)] hover:underline whitespace-nowrap"
                              >
                                <Archive className="h-3 w-3" aria-hidden="true" />
                                <span>Wayback</span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                              <a
                                href={`#challenger-${rec.id}`}
                                className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:text-[var(--accent-blue)] hover:underline whitespace-nowrap"
                              >
                                <span>Registry Section</span>
                                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
        )}
      </section>

      {!isChallenger ? (
        /* BRANCH A: INCUMBENT ACCOUNTABILITY TEMPLATE */
        <div className="space-y-8">
          <section
            id="section-promises"
            className="scroll-mt-24 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
          >
            <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  01. Campaign Promises &amp; Legislative Record
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Verified pledges and bills linked to primary citations.
                </p>
              </div>

              <div
                role="group"
                aria-label="Filter promises by completion status"
                className="flex flex-wrap items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-1 self-start lg:self-auto"
              >
                {(
                  [
                    { key: 'all', label: `All (${promises.length})` },
                    { key: 'Completed', label: `Completed (${completedPromises.length})` },
                    { key: 'In Progress', label: `In Progress (${inProgressPromises.length})` },
                    { key: 'Stalled', label: `Stalled (${stalledPromises.length})` },
                    { key: 'Unfulfilled', label: `Unfulfilled (${unfulfilledPromises.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={promiseStatusFilter === tab.key}
                    onClick={() => setPromiseStatusFilter(tab.key)}
                    className={`min-h-[36px] rounded px-3 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      promiseStatusFilter === tab.key
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-blue)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredPromises.length === 0 ? (
              <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 text-xs text-[var(--text-secondary)] space-y-3">
                <p>
                  {promises.length === 0
                    ? 'No itemized promise or legislative records have been published in Section 01 yet.'
                    : `No itemized records match the "${promiseStatusFilter}" filter (${promises.length} itemized record${
                        promises.length === 1 ? '' : 's'
                      } in Section 01).`}
                </p>
                <div className="flex flex-wrap items-center gap-3 font-semibold">
                  {promiseStatusFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setPromiseStatusFilter('all')}
                      className="text-[var(--accent-blue)] hover:underline cursor-pointer"
                    >
                      Show All Documented Promises ({promises.length})
                    </button>
                  )}
                  <a href="#section-vault" className="text-[var(--accent-blue)] hover:underline">
                    Jump to Primary Source Vault ({vaultEntries.length})
                  </a>
                  <button
                    type="button"
                    onClick={() => openCorrectionFor('promise', 'Completed Promise / Bill Citation')}
                    className="text-[var(--status-verified)] hover:underline cursor-pointer"
                  >
                    + Submit Cited Promise Record
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {filteredPromises.map((item) => (
                  <DossierRecordRow
                    key={item.id}
                    item={item}
                    isPrimaryLive={isItemPrimaryLive(item)}
                    onFlagCorrection={openCorrectionFor}
                  />
                ))}
              </div>
            )}
          </section>

          <section
            id="section-projects"
            className="scroll-mt-24 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
          >
            <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {candidate.office_sought === 'Senator' ||
                  candidate.office_sought === 'District Representative'
                    ? '02. Enacted Laws, Programs & Public Projects'
                    : '02. Active & Completed Projects'}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {candidate.office_sought === 'Senator' ||
                  candidate.office_sought === 'District Representative'
                    ? 'Passed Republic Acts, national programs, and funded district projects.'
                    : 'Budgets, timelines, and implementation milestones.'}
                </p>
              </div>

              <div
                role="group"
                aria-label="Filter projects by implementation status"
                className="flex flex-wrap items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-1 self-start lg:self-auto"
              >
                {(
                  [
                    { key: 'all', label: `All (${projects.length})` },
                    { key: 'Completed', label: `Completed (${completedProjects.length})` },
                    { key: 'In Progress', label: `Active (${activeProjects.length})` },
                    { key: 'Stalled', label: `Stalled (${stalledProjects.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={projectStatusFilter === tab.key}
                    onClick={() => setProjectStatusFilter(tab.key)}
                    className={`min-h-[36px] rounded px-3 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      projectStatusFilter === tab.key
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-blue)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 text-xs text-[var(--text-secondary)] space-y-3">
                <p>
                  {projects.length === 0
                    ? 'No itemized infrastructure or LGU project records have been published in Section 02 yet.'
                    : `No itemized projects match the "${projectStatusFilter}" filter (${projects.length} itemized project${
                        projects.length === 1 ? '' : 's'
                      } in Section 02).`}
                </p>
                <div className="flex flex-wrap items-center gap-3 font-semibold">
                  {projectStatusFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setProjectStatusFilter('all')}
                      className="text-[var(--accent-blue)] hover:underline cursor-pointer"
                    >
                      Show All Documented Projects ({projects.length})
                    </button>
                  )}
                  <a href="#section-vault" className="text-[var(--accent-blue)] hover:underline">
                    Jump to Primary Source Vault ({vaultEntries.length})
                  </a>
                  <button
                    type="button"
                    onClick={() => openCorrectionFor('project', 'Verified LGU / Public Project')}
                    className="text-[var(--status-verified)] hover:underline cursor-pointer"
                  >
                    + Submit Cited Project Record
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {filteredProjects.map((item) => (
                  <DossierRecordRow
                    key={item.id}
                    item={item}
                    isPrimaryLive={isItemPrimaryLive(item)}
                    onFlagCorrection={openCorrectionFor}
                  />
                ))}
              </div>
            )}
          </section>

          <section
            id="section-audits"
            className="scroll-mt-24 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
          >
            <div className="flex flex-col gap-2 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  03. Audits &amp; Legal Records
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Attributed COA audit findings, legal resolutions, and official responses.
                </p>
              </div>
              <a
                href={`mailto:records@domain.ph?subject=${encodeURIComponent(
                  `Official Response / Clearance — ${candidate.full_name}`
                )}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 self-start rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent-blue)] whitespace-nowrap hover:border-[var(--accent-blue)] sm:self-auto"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Right of Reply: records@domain.ph</span>
              </a>
            </div>

            {audits.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                No published COA audit flags or Ombudsman/court controversies recorded for this
                official.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {audits.map((item) => (
                  <DossierRecordRow
                    key={item.id}
                    item={item}
                    isPrimaryLive={isItemPrimaryLive(item)}
                    onFlagCorrection={openCorrectionFor}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* BRANCH B: 2-TIER CHALLENGER ACCOUNTABILITY TEMPLATE */
        <div className="space-y-8">
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              How Challengers Are Evaluated:{' '}
            </span>
            First-time challengers do not have prior public-office COA audit reports or legislative
            voting logs. To provide fair context without endorsing unverified claims, BantayRecord
            separates editor-compiled public registries from candidate-submitted platforms and
            verified institutional affiliations.
          </div>

          <section
            id="tier-1-baseline"
            className="scroll-mt-24 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
          >
            <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-3 sm:flex-row sm:items-baseline sm:justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                01. Public-Record Baseline (Editor-Compiled)
              </h2>
              <span className="text-xs text-[var(--text-secondary)]">
                COMELEC COC · SEC/DTI Registries · PRC/IBP Licenses · Public Court Checks
              </span>
            </div>
            {tier1Records.length === 0 ? (
              <p className="pt-4 text-xs text-[var(--text-secondary)]">
                Public registry entries are currently under editorial verification.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {tier1Records.map((rec) => (
                  <ChallengerRecordRow key={rec.id} record={rec} />
                ))}
              </div>
            )}
          </section>

          <section
            id="tier-2-platform"
            className="scroll-mt-24 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
          >
            <div className="flex flex-col gap-2 border-b border-[var(--border-hairline)] pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  02. Candidate-Submitted Platform &amp; Credential Verification
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Self-submitted pledges are explicitly labeled; organizational roles earn a{' '}
                  <span className="font-semibold text-[var(--status-verified)]">
                    Verified Affiliation
                  </span>{' '}
                  badge only upon institutional domain email or registry confirmation.
                </p>
              </div>
              <a
                href={`mailto:records@domain.ph?subject=${encodeURIComponent(
                  `Challenger Platform / Affiliation — ${candidate.full_name}`
                )}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 self-start rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)] whitespace-nowrap hover:border-[var(--accent-blue)] sm:self-auto"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Verify via records@domain.ph</span>
              </a>
            </div>

            {tier2Records.length === 0 && challengerItems.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                No candidate platform or affiliation filings submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {tier2Records.map((rec) => (
                  <ChallengerRecordRow key={rec.id} record={rec} />
                ))}
                {challengerItems.map((item) => (
                  <DossierRecordRow
                    key={item.id}
                    item={item}
                    isPrimaryLive={isItemPrimaryLive(item)}
                    onFlagCorrection={openCorrectionFor}
                  />
                ))}
              </div>
            )}
          </section>

          <section
            id="section-audits"
            className="scroll-mt-24 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
          >
            <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-3 sm:flex-row sm:items-baseline sm:justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                03. Public Court &amp; Administrative Clearance Records
              </h2>
              <span className="text-xs text-[var(--text-secondary)]">
                Applicable only to public administrative or court filings
              </span>
            </div>
            {audits.length === 0 ? (
              <p className="pt-4 text-xs text-[var(--text-secondary)]">
                No prior public office COA audits apply; see the public court and COMELEC COC
                baseline disclosures above.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {audits.map((item) => (
                  <DossierRecordRow
                    key={item.id}
                    item={item}
                    isPrimaryLive={isItemPrimaryLive(item)}
                    onFlagCorrection={openCorrectionFor}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 04. PRIMARY SOURCE VAULT (DUAL ORIGINAL + WAYBACK ARCHIVE LINKS) */}
      <section
        id="section-vault"
        className="scroll-mt-24 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
      >
        <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              04. Primary Source Vault
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Every citation stores both the original URL and a Wayback Machine snapshot.
            </p>
          </div>
          <span className="font-mono text-sm tabular-nums text-[var(--text-secondary)]">
            {vaultEntries.length} archived {vaultEntries.length === 1 ? 'citation' : 'citations'}
          </span>
        </div>

        <ul className="divide-y divide-[var(--border-hairline)]">
          {vaultEntries.map((src) => (
            <li
              id={`vault-${src.id}`}
              key={src.id}
              className="scroll-mt-24 flex flex-col gap-3 py-4 first:pt-1 last:pb-1 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {src.documentType}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{src.publisher}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{src.publishedDate}</span>
                  {!src.isPrimaryLive && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--accent-gold)]">
                        Primary URL offline — Archived Wayback Snapshot active
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">{src.title}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 font-mono text-xs sm:text-sm shrink-0">
                <a
                  href={src.originalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3.5 py-1.5 whitespace-nowrap hover:border-[var(--accent-blue)] ${
                    src.isPrimaryLive ? 'text-[var(--accent-blue)]' : 'text-[var(--text-secondary)] opacity-80'
                  }`}
                >
                  <FileCheck2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{src.isPrimaryLive ? 'Original URL' : 'Original URL (Offline)'}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={src.archiveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[var(--status-verified)] bg-[var(--bg-primary)] px-3.5 py-1.5 font-semibold text-[var(--status-verified)] whitespace-nowrap hover:opacity-85"
                >
                  <Archive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Wayback Snapshot</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <CommunitySubmissionModal
        isOpen={submissionModalOpen}
        onClose={() => setSubmissionModalOpen(false)}
        candidates={[candidate]}
        initialCandidateId={candidate.id}
        initialSection={modalInitialSection}
        initialClaimTitle={modalInitialTitle}
      />

      <ShareSummaryCardModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        candidate={candidate}
        primarySourceUrl={primaryVaultUrl}
      />
    </div>
  );
}
