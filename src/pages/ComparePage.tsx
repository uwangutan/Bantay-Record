import {
  AlertCircle,
  Archive,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  RotateCcw,
  Scale,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAllPublishedCandidates, resolveWaybackUrl } from '../lib/api';
import { getCandidateElectionMeta } from '../lib/electionCycle';
import { Link } from '../lib/router';
import type { Candidate, DossierItem, DossierStatusBadge } from '../types';

type BreakdownRowKey = 'promises' | 'projects' | 'audits' | 'challenger' | 'sources';

interface RacePreset {
  id: string;
  label: string;
  subtitle: string;
  slugs: string[];
}

const RACE_PRESETS: RacePreset[] = [
  {
    id: 'cebu-gov',
    label: 'Cebu Governor Race',
    subtitle: 'May 12, 2025 Race (Completed) · Incumbent vs. Winner',
    slugs: ['gwendolyn-garcia', 'pamela-baricuatro'],
  },
  {
    id: 'cebu-city-mayor',
    label: 'Cebu City Mayor Race',
    subtitle: 'May 12, 2025 Race (Completed) · Incumbent vs. Winner',
    slugs: ['raymond-alvin-garcia', 'nestor-archival'],
  },
  {
    id: 'district-reps',
    label: 'Cebu District Representatives',
    subtitle: 'May 12, 2025 Winners (Completed) · 2025–2028 Term',
    slugs: ['rhea-gullas', 'rachel-del-mar'],
  },
  {
    id: 'national',
    label: 'National Contenders',
    subtitle: '2022–2028 Incumbent & May 2025 Challenger (Completed)',
    slugs: ['risa-hontiveros', 'heidi-mendoza'],
  },
];

function StatusTag({ badge }: { badge: DossierStatusBadge }) {
  const cls = (() => {
    switch (badge) {
      case 'Completed':
      case 'Cleared':
        return 'text-[var(--status-verified)]';
      case 'COA Flagged':
      case 'Under Investigation':
      case 'Unfulfilled':
        return 'text-[var(--accent-red)]';
      case 'Stalled':
        return 'text-[var(--text-primary)] underline decoration-[var(--accent-gold)] decoration-2 underline-offset-4';
      default:
        return 'text-[var(--accent-blue)]';
    }
  })();

  const isFlag =
    badge === 'COA Flagged' || badge === 'Under Investigation' || badge === 'Unfulfilled';
  const isDone = badge === 'Completed' || badge === 'Cleared';

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${cls}`}>
      {isDone && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      {isFlag && <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{badge}</span>
    </span>
  );
}

function BreakdownItemsList({
  items,
  candidateSlug,
  sectionHash,
  emptyMessage,
}: {
  items: DossierItem[];
  candidateSlug: string;
  sectionHash: string;
  emptyMessage: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{emptyMessage}</p>;
  }

  return (
    <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] pt-2">
      {items.map((item) => (
        <li key={item.id} className="py-3 first:pt-1 last:pb-0 space-y-2">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <StatusTag badge={item.status_badge} />
            {item.suggested_context_tag && (
              <Link
                to="/charter"
                className="text-xs font-medium text-[var(--accent-blue)] hover:underline"
              >
                {item.suggested_context_tag}
              </Link>
            )}
            {item.budget_php && (
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                {item.budget_php}
              </span>
            )}
            {item.timeline && (
              <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                ({item.timeline})
              </span>
            )}
          </div>

          <p className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</p>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {item.factual_summary}
          </p>

          {item.context_note && (
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">Context Note: </span>
              {item.context_note}
            </p>
          )}

          {item.official_response && (
            <p className="text-xs leading-relaxed text-[var(--accent-blue)]">
              <span className="font-semibold">
                Official Response ({item.official_response.submitted_at}):{' '}
              </span>
              {item.official_response.summary}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
            <a
              href={item.source_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--accent-blue)] hover:underline"
            >
              <span>Primary Source</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={resolveWaybackUrl(item.archive_url, item.source_url)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--status-verified)] hover:underline"
            >
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Wayback</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link
              to={`/candidate/${candidateSlug}${sectionHash}`}
              className="text-[var(--text-primary)] hover:text-[var(--accent-blue)] hover:underline"
            >
              View in Dossier &rarr;
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

function CompareShareModal({
  isOpen,
  onClose,
  candidates,
}: {
  isOpen: boolean;
  onClose: () => void;
  candidates: Candidate[];
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://bantayrecord.ph';

  const summaryText = [
    'BANTAYRECORD — SIDE-BY-SIDE CANDIDATE COMPARISON',
    ...candidates.map((c) => {
      const promises = c.dossier_items.filter((i) => i.section_type === 'promise');
      const projects = c.dossier_items.filter((i) => i.section_type === 'project');
      const audits = c.dossier_items.filter((i) => i.section_type === 'audit_controversy');
      return [
        `\n• ${c.full_name} (${c.office_sought} · ${
          c.candidate_type === 'incumbent' ? 'Incumbent' : 'Challenger'
        } · ${getCandidateElectionMeta(c).shortLabel})`,
        `  ${getCandidateElectionMeta(c).shortPositions}`,
        `  Promises tracked: ${c.summary_metrics.promises_completed}/${c.summary_metrics.promises_total} (${promises.length} itemized) | Projects: ${c.summary_metrics.projects_completed} done, ${c.summary_metrics.projects_active} active (${projects.length} itemized) | Active COA Flags: ${c.summary_metrics.coa_flags_count} (${audits.length} audit entries)`,
        `  Verified ${c.last_verified_at}: ${origin}/candidate/${c.slug}`,
      ].join('\n');
    }),
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-share-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] space-y-4">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Messenger, Viber &amp; Community Chat Export
            </p>
            <h2 id="compare-share-title" className="mt-1 font-display text-lg font-bold">
              Shareable Comparison Summary Card
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison card modal"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 font-mono text-[11px] leading-relaxed text-[var(--text-primary)]">
          {summaryText}
        </pre>

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[var(--accent-blue)] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied Comparison Card</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy for Messenger / Viber</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ComparePage() {
  const [allCandidates, setAllCandidates] = useState<Candidate[]>([]);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    'gwendolyn-garcia',
    'pamela-baricuatro',
  ]);
  const [expandedRows, setExpandedRows] = useState<Record<BreakdownRowKey, boolean>>({
    promises: true,
    projects: true,
    audits: true,
    challenger: false,
    sources: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getAllPublishedCandidates();
      setAllCandidates(list);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to load published candidates for comparison.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const comparedCandidates = useMemo(() => {
    const bySlug = new Map(allCandidates.map((c) => [c.slug, c]));
    return selectedSlugs
      .map((slug) => bySlug.get(slug))
      .filter((c): c is Candidate => Boolean(c));
  }, [allCandidates, selectedSlugs]);

  const hasIncumbent = comparedCandidates.some((c) => c.candidate_type === 'incumbent');
  const hasChallenger = comparedCandidates.some((c) => c.candidate_type === 'challenger');

  const toggleRow = (key: BreakdownRowKey) => {
    setExpandedRows((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAllExpanded = (open: boolean) => {
    setExpandedRows({
      promises: open,
      projects: open,
      audits: open,
      challenger: open,
      sources: open,
    });
  };

  const handleSlotChange = (index: number, newSlug: string) => {
    setSelectedSlugs((prev) => {
      const next = [...prev];
      if (!newSlug && index === 2) {
        return next.slice(0, 2);
      }
      if (index >= next.length && newSlug) {
        return [...next, newSlug];
      }
      next[index] = newSlug;
      return next.filter((val, idx, arr) => Boolean(val) && arr.indexOf(val) === idx);
    });
  };

  const allExpanded = Object.values(expandedRows).every(Boolean);

  return (
    <div className="space-y-10">
      <header className="space-y-5 border-b border-[var(--border-hairline)] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Candidate Governance Comparison
          </h1>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAllExpanded(!allExpanded)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap hover:border-[var(--accent-blue)] cursor-pointer"
            >
              {allExpanded ? (
                <>
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  <span>Collapse All</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  <span>Expand All</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={comparedCandidates.length === 0}
              onClick={() => setShareOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-[var(--accent-blue)] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Share Summary</span>
            </button>
          </div>
        </div>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
          Select 2–3 candidates in the same race to compare their promises, projects, audit records, and source citations side by side.
        </p>

        {/* Same-Seat Quick Race Presets */}
        <div className="space-y-2.5">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Same-Seat Race Presets
          </p>
          <div className="flex flex-wrap gap-2.5">
            {RACE_PRESETS.map((preset) => {
              const isSelected =
                preset.slugs.length === selectedSlugs.length &&
                preset.slugs.every((s, idx) => selectedSlugs[idx] === s);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedSlugs(preset.slugs)}
                  className={`min-h-[44px] rounded-md border px-4 py-2 text-left text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent-blue)] bg-[var(--bg-surface)] text-[var(--accent-blue)] font-semibold'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-blue)]'
                  }`}
                >
                  <span className="block font-semibold whitespace-nowrap">{preset.label}</span>
                  <span className="block text-xs font-normal text-[var(--text-secondary)] whitespace-nowrap">
                    {preset.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom 2–3 Candidate Slot Pickers */}
        {allCandidates.length > 0 && (
          <div className="grid grid-cols-1 gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 md:grid-cols-3">
            {[0, 1, 2].map((slotIdx) => {
              const currentVal = selectedSlugs[slotIdx] ?? '';
              return (
                <div key={slotIdx}>
                  <label
                    htmlFor={`compare-slot-${slotIdx}`}
                    className="block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {slotIdx === 2
                      ? 'Candidate Slot 3 (Optional)'
                      : `Candidate Slot ${slotIdx + 1}`}
                  </label>
                  <select
                    id={`compare-slot-${slotIdx}`}
                    value={currentVal}
                    onChange={(e) => handleSlotChange(slotIdx, e.target.value)}
                    className="mt-1.5 w-full min-h-[42px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
                  >
                    {slotIdx === 2 && <option value="">None (Compare 2 candidates)</option>}
                    {allCandidates.map((c) => {
                      const alreadyUsedElsewhere =
                        selectedSlugs.includes(c.slug) && c.slug !== currentVal;
                      return (
                        <option key={c.id} value={c.slug} disabled={alreadyUsedElsewhere}>
                          {c.full_name} — {c.office_sought} (
                          {c.candidate_type === 'incumbent' ? 'Incumbent' : 'Challenger'})
                        </option>
                      );
                    })}
                  </select>
                </div>
              );
            })}
          </div>
        )}
      </header>

      {hasIncumbent && hasChallenger && (
        <div className="flex items-start gap-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          <Scale
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]"
            aria-hidden="true"
          />
          <p>
            <strong className="font-semibold text-[var(--text-primary)]">
              Incumbent vs. Challenger Context Note:{' '}
            </strong>
            You are comparing an incumbent official with a first-time challenger. Incumbents carry
            prior COA audit reports, project budgets, and legislative records; challengers are
            evaluated using verified public registries, organizational affiliations, and public
            court records.
          </p>
        </div>
      )}

      {error ? (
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
                Unable to load comparison matrix
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-blue)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : loading ? (
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-sm text-[var(--text-secondary)]">
          Loading candidate comparison records...
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <table className="w-full min-w-[720px] table-fixed text-left text-sm">
            <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]">
              <tr>
                <th className="w-60 px-4 py-4 align-top text-sm font-semibold text-[var(--text-secondary)]">
                  Governance Criterion
                </th>
                {comparedCandidates.map((cand) => (
                  <th key={cand.id} className="px-4 py-4 align-top">
                    <div className="space-y-1.5">
                      <p className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                        Ballot #{cand.ballot_number} ·{' '}
                        {cand.candidate_type === 'incumbent'
                          ? 'Incumbent'
                          : 'Challenger'}
                      </p>
                      <Link
                        to={`/candidate/${cand.slug}`}
                        className="font-display text-lg font-bold text-[var(--text-primary)] hover:text-[var(--accent-blue)] hover:underline"
                      >
                        {cand.full_name}
                      </Link>
                      <p className="text-sm font-normal text-[var(--text-secondary)]">
                        {cand.office_sought} · {cand.party_or_coalition}
                      </p>
                      <p className="text-xs font-normal text-[var(--text-secondary)]">
                        {getCandidateElectionMeta(cand).shortLabel}
                      </p>
                      <p className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-verified)]">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Verified {cand.last_verified_at}</span>
                      </p>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--border-hairline)]">
              {/* 0. RECENT GOVERNMENT POSITIONS HELD */}
              <tr>
                <td className="px-4 py-4 align-top">
                  <span className="block text-xs font-semibold text-[var(--text-primary)]">
                    Recent Government Positions Held
                  </span>
                  <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
                    Elected &amp; appointed offices prior to or during this cycle
                  </span>
                </td>

                {comparedCandidates.map((cand) => {
                  const positions = getCandidateElectionMeta(cand).recentPositions;
                  return (
                    <td key={cand.id} className="px-4 py-4 align-top">
                      {positions.length === 0 ? (
                        <p className="text-xs text-[var(--text-secondary)]">
                          No prior government office records listed.
                        </p>
                      ) : (
                        <ul className="space-y-2 text-xs">
                          {positions.map((pos) => (
                            <li key={`${pos.role}-${pos.period}`}>
                              <span className="block font-semibold text-[var(--text-primary)]">
                                {pos.role}
                              </span>
                              <span className="block text-[var(--text-secondary)] tabular-nums">
                                {pos.period}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* 1. PROMISES & LEGISLATIVE BREAKDOWN DROPDOWN */}
              <tr>
                <td className="px-4 py-4 align-top">
                  <button
                    type="button"
                    aria-expanded={expandedRows.promises}
                    onClick={() => toggleRow('promises')}
                    className="flex w-full items-start justify-between gap-2 text-left cursor-pointer group"
                  >
                    <div>
                      <span className="block text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
                        01. Campaign Promises &amp; Legislative Output
                      </span>
                      <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
                        {expandedRows.promises
                          ? 'Hide itemized promise & bill breakdown'
                          : 'Expand specific promises, bills & Context Notes'}
                      </span>
                    </div>
                    {expandedRows.promises ? (
                      <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
                    ) : (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                    )}
                  </button>
                </td>

                {comparedCandidates.map((cand) => {
                  const promises = cand.dossier_items.filter((i) => i.section_type === 'promise');
                  const challengerPlatforms = cand.dossier_items.filter(
                    (i) => i.section_type === 'challenger_record'
                  );
                  const completed = promises.filter((i) => i.status_badge === 'Completed').length;
                  const stalled = promises.filter((i) => i.status_badge === 'Stalled').length;

                  return (
                    <td key={cand.id} className="px-4 py-4 align-top space-y-3">
                      <button
                        type="button"
                        aria-expanded={expandedRows.promises}
                        onClick={() => toggleRow('promises')}
                        className="flex w-full items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--accent-blue)] cursor-pointer"
                      >
                        <div className="tabular-nums">
                          {cand.candidate_type === 'incumbent' ? (
                            <>
                              <span className="block font-semibold text-[var(--text-primary)]">
                                {completed} completed · {stalled} stalled ({promises.length} itemized)
                              </span>
                              <span className="block text-[11px] text-[var(--text-secondary)]">
                                Term ledger: {cand.summary_metrics.promises_completed}/
                                {cand.summary_metrics.promises_total}
                                {typeof cand.summary_metrics.bills_authored === 'number'
                                  ? ` · ${cand.summary_metrics.bills_authored} bills authored`
                                  : ''}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="block font-semibold text-[var(--text-primary)]">
                                {challengerPlatforms.length} Candidate-Submitted{' '}
                                {challengerPlatforms.length === 1 ? 'Proposal' : 'Proposals'}
                              </span>
                              <span className="block text-[11px] text-[var(--text-secondary)]">
                                No prior legislative voting record
                              </span>
                            </>
                          )}
                        </div>
                        {expandedRows.promises ? (
                          <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                        )}
                      </button>

                      {expandedRows.promises && (
                        <BreakdownItemsList
                          items={
                            cand.candidate_type === 'incumbent' ? promises : challengerPlatforms
                          }
                          candidateSlug={cand.slug}
                          sectionHash={
                            cand.candidate_type === 'incumbent'
                              ? '#section-promises'
                              : '#tier-2-platform'
                          }
                          emptyMessage="No itemized promise or platform proposals published yet."
                        />
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* 2. ACTIVE & COMPLETED PROJECTS BREAKDOWN DROPDOWN */}
              <tr>
                <td className="px-4 py-4 align-top">
                  <button
                    type="button"
                    aria-expanded={expandedRows.projects}
                    onClick={() => toggleRow('projects')}
                    className="flex w-full items-start justify-between gap-2 text-left cursor-pointer group"
                  >
                    <div>
                      <span className="block text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
                        02. Active &amp; Completed Projects
                      </span>
                      <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
                        {expandedRows.projects
                          ? 'Hide project budgets, timelines & links'
                          : 'Expand specific projects, budgets & timelines'}
                      </span>
                    </div>
                    {expandedRows.projects ? (
                      <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
                    ) : (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                    )}
                  </button>
                </td>

                {comparedCandidates.map((cand) => {
                  const projects = cand.dossier_items.filter((i) => i.section_type === 'project');
                  const done = projects.filter((i) => i.status_badge === 'Completed').length;
                  const active = projects.filter((i) => i.status_badge === 'In Progress').length;

                  return (
                    <td key={cand.id} className="px-4 py-4 align-top space-y-3">
                      <button
                        type="button"
                        aria-expanded={expandedRows.projects}
                        onClick={() => toggleRow('projects')}
                        className="flex w-full items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--accent-blue)] cursor-pointer"
                      >
                        <div className="tabular-nums">
                          {cand.candidate_type === 'incumbent' ? (
                            <>
                              <span className="block font-semibold text-[var(--text-primary)]">
                                {done} completed · {active} active ({projects.length} itemized)
                              </span>
                              <span className="block text-[11px] text-[var(--text-secondary)]">
                                Term archive: {cand.summary_metrics.projects_completed} done ·{' '}
                                {cand.summary_metrics.projects_active} active
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="block font-semibold text-[var(--text-secondary)]">
                                N/A (First-Time Challenger)
                              </span>
                              <span className="block text-[11px] text-[var(--text-secondary)]">
                                No prior LGU capital outlay authority
                              </span>
                            </>
                          )}
                        </div>
                        {expandedRows.projects ? (
                          <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                        )}
                      </button>

                      {expandedRows.projects && (
                        <BreakdownItemsList
                          items={projects}
                          candidateSlug={cand.slug}
                          sectionHash="#section-projects"
                          emptyMessage={
                            cand.candidate_type === 'challenger'
                              ? 'First-time challengers have no prior public LGU project executions.'
                              : 'No itemized project records published yet.'
                          }
                        />
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* 3. COA AUDIT FLAGS, CLEARANCES & LEGAL BREAKDOWN DROPDOWN */}
              <tr>
                <td className="px-4 py-4 align-top">
                  <button
                    type="button"
                    aria-expanded={expandedRows.audits}
                    onClick={() => toggleRow('audits')}
                    className="flex w-full items-start justify-between gap-2 text-left cursor-pointer group"
                  >
                    <div>
                      <span className="block text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
                        03. COA Audit Flags &amp; Legal Clearances
                      </span>
                      <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
                        {expandedRows.audits
                          ? 'Hide COA findings & Official Response filings'
                          : 'Expand specific audit observations & clearances'}
                      </span>
                    </div>
                    {expandedRows.audits ? (
                      <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
                    ) : (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                    )}
                  </button>
                </td>

                {comparedCandidates.map((cand) => {
                  const audits = cand.dossier_items.filter(
                    (i) => i.section_type === 'audit_controversy'
                  );
                  const openFlags = audits.filter(
                    (i) =>
                      i.status_badge === 'COA Flagged' ||
                      i.status_badge === 'Under Investigation'
                  ).length;
                  const clearedCount = audits.filter((i) => i.status_badge === 'Cleared').length;

                  return (
                    <td key={cand.id} className="px-4 py-4 align-top space-y-3">
                      <button
                        type="button"
                        aria-expanded={expandedRows.audits}
                        onClick={() => toggleRow('audits')}
                        className="flex w-full items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--accent-blue)] cursor-pointer"
                      >
                        <div className="tabular-nums">
                          {cand.candidate_type === 'incumbent' ? (
                            <>
                              <span
                                className={`block font-semibold ${
                                  openFlags > 0
                                    ? 'text-[var(--accent-red)]'
                                    : 'text-[var(--status-verified)]'
                                }`}
                              >
                                {openFlags} Active COA{' '}
                                {openFlags === 1 ? 'Flag' : 'Flags'} · {clearedCount} Cleared
                              </span>
                              <span className="block text-[11px] text-[var(--text-secondary)]">
                                {audits.length} verified audit/legal{' '}
                                {audits.length === 1 ? 'entry' : 'entries'}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="block font-semibold text-[var(--status-verified)]">
                                0 Prior Office COA Flags
                              </span>
                              <span className="block text-[11px] text-[var(--text-secondary)]">
                                Checked via COMELEC COC &amp; public court registries
                              </span>
                            </>
                          )}
                        </div>
                        {expandedRows.audits ? (
                          <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                        )}
                      </button>

                      {expandedRows.audits && (
                        <BreakdownItemsList
                          items={audits}
                          candidateSlug={cand.slug}
                          sectionHash="#section-audits"
                          emptyMessage={
                            cand.candidate_type === 'challenger'
                              ? 'No prior public office COA audit reports apply; see public court checks below.'
                              : 'Zero published COA audit flags or Ombudsman complaints on record.'
                          }
                        />
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* 4. CHALLENGER 2-TIER PUBLIC REGISTRIES & AFFILIATIONS DROPDOWN */}
              {hasChallenger && (
                <tr>
                  <td className="px-4 py-4 align-top">
                    <button
                      type="button"
                      aria-expanded={expandedRows.challenger}
                      onClick={() => toggleRow('challenger')}
                      className="flex w-full items-start justify-between gap-2 text-left cursor-pointer group"
                    >
                      <div>
                        <span className="block text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
                          04. Challenger Registries &amp; Verified Affiliations
                        </span>
                        <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
                          {expandedRows.challenger
                            ? 'Hide COMELEC, SEC, PRC/IBP & affiliation records'
                            : 'Expand public registries & verified affiliations'}
                        </span>
                      </div>
                      {expandedRows.challenger ? (
                        <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
                      ) : (
                        <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                      )}
                    </button>
                  </td>

                  {comparedCandidates.map((cand) => {
                    const recs = cand.challenger_records ?? [];
                    const tier1 = recs.filter((r) => r.tier === 1).length;
                    const verifiedOrgs = recs.filter(
                      (r) => r.verification_status === 'Verified Affiliation'
                    ).length;

                    return (
                      <td key={cand.id} className="px-4 py-4 align-top space-y-3">
                        <button
                          type="button"
                          aria-expanded={expandedRows.challenger}
                          onClick={() => toggleRow('challenger')}
                          className="flex w-full items-center justify-between gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--accent-blue)] cursor-pointer"
                        >
                          <div className="tabular-nums">
                            {cand.candidate_type === 'challenger' ? (
                              <>
                                <span className="block font-semibold text-[var(--text-primary)]">
                                  {tier1} Public Registries · {verifiedOrgs} Verified Org
                                </span>
                                <span className="block text-[11px] text-[var(--text-secondary)]">
                                  Public registry &amp; affiliation checks
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="block font-semibold text-[var(--text-secondary)]">
                                  Incumbent Dossier Track
                                </span>
                                <span className="block text-[11px] text-[var(--text-secondary)]">
                                  Evaluated via public office record
                                </span>
                              </>
                            )}
                          </div>
                          {expandedRows.challenger ? (
                            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                          )}
                        </button>

                        {expandedRows.challenger && (
                          <div className="space-y-2 border-t border-[var(--border-hairline)] pt-2">
                            {recs.length === 0 ? (
                              <p className="text-xs text-[var(--text-secondary)]">
                                Not applicable (sitting incumbent profile).
                              </p>
                            ) : (
                              recs.map((rec) => (
                                <div key={rec.id} className="space-y-1 py-1.5">
                                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                    <span className="font-mono font-semibold text-[var(--text-secondary)]">
                                      {rec.tier === 1 ? 'Public Registry' : 'Platform / Affiliation'} ·{' '}
                                      {rec.category}
                                    </span>
                                    {rec.verification_status === 'Verified Affiliation' ? (
                                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--status-verified)]">
                                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                        Verified Affiliation — {rec.verified_affiliation_org}
                                      </span>
                                    ) : rec.verification_status === 'Public-Record Baseline' ? (
                                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-blue)]">
                                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                                        Public-Record Baseline
                                      </span>
                                    ) : (
                                      <span className="font-medium text-[var(--text-secondary)]">
                                        Candidate-Submitted Platform / Bio
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                                    {rec.label}
                                  </p>
                                  <p className="text-xs text-[var(--text-secondary)]">
                                    {rec.summary}
                                  </p>
                                  <div className="flex items-center gap-3 font-mono text-[11px]">
                                    <a
                                      href={rec.source_url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-[var(--accent-blue)] hover:underline"
                                    >
                                      Original Registry
                                    </a>
                                    <a
                                      href={resolveWaybackUrl(rec.archive_url, rec.source_url)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-[var(--status-verified)] hover:underline"
                                    >
                                      Wayback Snapshot
                                    </a>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              )}

              {/* 5. ARCHIVED SOURCES & DOSSIER LINK */}
              <tr>
                <td className="px-4 py-4 align-top">
                  <button
                    type="button"
                    aria-expanded={expandedRows.sources}
                    onClick={() => toggleRow('sources')}
                    className="flex w-full items-start justify-between gap-2 text-left cursor-pointer group"
                  >
                    <div>
                      <span className="block text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
                        {hasChallenger ? '05.' : '04.'} Archived Citations &amp; Full Dossier
                      </span>
                      <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
                        {expandedRows.sources
                          ? 'Hide primary + Wayback citation list'
                          : 'Expand all primary & Wayback URLs'}
                      </span>
                    </div>
                    {expandedRows.sources ? (
                      <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]" />
                    ) : (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                    )}
                  </button>
                </td>

                {comparedCandidates.map((cand) => {
                  const sourceMap = new Map<
                    string,
                    { title: string; original: string; archive: string }
                  >();
                  for (const i of cand.dossier_items) {
                    sourceMap.set(i.source_url, {
                      title: i.title,
                      original: i.source_url,
                      archive: resolveWaybackUrl(i.archive_url, i.source_url),
                    });
                  }
                  for (const r of cand.challenger_records ?? []) {
                    sourceMap.set(r.source_url, {
                      title: r.label,
                      original: r.source_url,
                      archive: resolveWaybackUrl(r.archive_url, r.source_url),
                    });
                  }
                  const uniqueUrls = Array.from(sourceMap.values());

                  return (
                    <td key={cand.id} className="px-4 py-4 align-top space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          aria-expanded={expandedRows.sources}
                          onClick={() => toggleRow('sources')}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)] cursor-pointer tabular-nums"
                        >
                          <span>{uniqueUrls.length} Cited Sources</span>
                          {expandedRows.sources ? (
                            <ChevronUp className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                          )}
                        </button>

                        <Link
                          to={`/candidate/${cand.slug}`}
                          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[var(--accent-blue)] hover:underline whitespace-nowrap"
                        >
                          <span>Full Dossier</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>

                      {expandedRows.sources && (
                        <ul className="space-y-2 border-t border-[var(--border-hairline)] pt-2 text-xs">
                          {uniqueUrls.map((u) => (
                            <li key={u.original} className="space-y-0.5">
                              <p className="font-medium text-[var(--text-primary)]">{u.title}</p>
                              <div className="flex items-center gap-3 font-mono text-[11px]">
                                <a
                                  href={u.original}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[var(--accent-blue)] hover:underline"
                                >
                                  Original URL
                                </a>
                                <a
                                  href={u.archive}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[var(--status-verified)] hover:underline"
                                >
                                  Wayback Snapshot
                                </a>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <CompareShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        candidates={comparedCandidates}
      />
    </div>
  );
}
