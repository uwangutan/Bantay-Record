import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FilePlus2,
  Mail,
  MapPin,
  Pin,
  RotateCcw,
  Scale,
  Search,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CommunitySubmissionModal } from '../components/CommunitySubmissionModal';
import {
  getAllPublishedCandidates,
  getBallotForLocation,
  searchLocations,
} from '../lib/api';
import { Link } from '../lib/router';
import type { BallotLookupResult, Candidate, LocationBarangay } from '../types';

type CandidateFilter = 'all' | 'incumbent' | 'challenger';

const QUICK_SAMPLE_LOCATIONS: Array<{ id: string; label: string }> = [
  { id: 'loc-cebu-lahug', label: 'Brgy. Lahug · Cebu City North' },
  { id: 'loc-cebu-guadalupe', label: 'Brgy. Guadalupe · Cebu City South' },
  { id: 'loc-talisay-lawaan1', label: 'Brgy. Lawaan I · Talisay City' },
  { id: 'loc-mandaue-centro', label: 'Brgy. Centro · Mandaue City' },
  { id: 'loc-liloan-yati', label: 'Brgy. Yati · Liloan (5th Dist.)' },
];

function BallotBracket({
  id,
  title,
  subtitle,
  candidates,
  activeCampaignMode,
  candidateFilter,
  onResetFilter,
}: {
  id: string;
  title: string;
  subtitle: string;
  candidates: Candidate[];
  activeCampaignMode: boolean;
  candidateFilter: CandidateFilter;
  onResetFilter: () => void;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3">
      <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-2.5 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">{title}</h2>
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">
          {subtitle} · {candidates.length} {candidates.length === 1 ? 'candidate' : 'candidates'}
        </span>
      </div>

      {candidates.length === 0 ? (
        <div className="flex flex-col gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <span>
            No published{' '}
            {candidateFilter === 'all' ? '' : `${candidateFilter} `}
            candidates match this ballot bracket yet for the selected locality.
          </span>
          {candidateFilter !== 'all' && (
            <button
              type="button"
              onClick={onResetFilter}
              className="inline-flex min-h-[36px] items-center gap-1.5 self-start rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 font-semibold text-[var(--accent-blue)] whitespace-nowrap hover:border-[var(--accent-blue)] cursor-pointer sm:self-auto"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Show All Tracks</span>
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {candidates.map((cand) => {
            const isPinned = activeCampaignMode && cand.is_active_campaign_pinned;
            const tier1Count =
              cand.challenger_records?.filter((r) => r.tier === 1).length ?? 0;
            const hasVerifiedOrg =
              cand.challenger_records?.some(
                (r) => r.tier === 2 && r.verification_status === 'Verified Affiliation'
              ) ?? false;

            return (
              <div
                key={cand.id}
                className={`flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between ${
                  isPinned ? 'bg-[var(--accent-gold)]/10 dark:bg-[var(--accent-gold)]/6' : ''
                }`}
              >
                <div className="min-w-0 space-y-2">
                  {/* Row 1: Strict Ballot Order + Track + Pinning state (unboxed text) */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-secondary)]">
                    <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                      Ballot #{cand.ballot_number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{cand.office_sought}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        cand.candidate_type === 'incumbent'
                          ? 'font-semibold text-[var(--accent-blue)]'
                          : 'font-semibold text-[var(--text-primary)]'
                      }
                    >
                      {cand.candidate_type === 'incumbent'
                        ? 'Incumbent Record'
                        : 'First-Time Challenger'}
                    </span>
                    {isPinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                          <Pin
                            className="h-3 w-3 text-[var(--accent-gold)]"
                            aria-hidden="true"
                          />
                          Pinned (Active COMELEC Campaign)
                        </span>
                      </>
                    )}
                  </div>

                  {/* Row 2: Candidate Identity */}
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                      <Link
                        to={`/candidate/${cand.slug}`}
                        className="hover:text-[var(--accent-blue)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)]"
                      >
                        {cand.full_name}
                      </Link>
                    </h3>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {cand.ballot_name}
                    </span>
                  </div>

                  {/* Row 3: Barebones Public Record Nutrition Label Metrics */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)] tabular-nums">
                    {cand.candidate_type === 'incumbent' ? (
                      <>
                        <span>
                          Promises:{' '}
                          <strong className="font-semibold text-[var(--text-primary)]">
                            {cand.summary_metrics.promises_completed}/
                            {cand.summary_metrics.promises_total}
                          </strong>{' '}
                          completed
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Projects:{' '}
                          <strong className="font-semibold text-[var(--text-primary)]">
                            {cand.summary_metrics.projects_completed}
                          </strong>{' '}
                          completed, {cand.summary_metrics.projects_active} active
                        </span>
                        {typeof cand.summary_metrics.bills_authored === 'number' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              Bills authored:{' '}
                              <strong className="font-semibold text-[var(--text-primary)]">
                                {cand.summary_metrics.bills_authored}
                              </strong>
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            cand.summary_metrics.coa_flags_count > 0
                              ? 'font-semibold text-[var(--accent-red)]'
                              : 'font-medium text-[var(--status-verified)]'
                          }
                        >
                          {cand.summary_metrics.coa_flags_count}{' '}
                          {cand.summary_metrics.coa_flags_count === 1
                            ? 'Active COA Audit Flag'
                            : 'Active COA Audit Flags'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          Public Registries:{' '}
                          <strong className="font-semibold text-[var(--text-primary)]">
                            {tier1Count}
                          </strong>{' '}
                          verified
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            hasVerifiedOrg
                              ? 'font-semibold text-[var(--status-verified)]'
                              : 'font-medium text-[var(--text-primary)]'
                          }
                        >
                          {hasVerifiedOrg
                            ? 'Verified Affiliation'
                            : 'Candidate-Submitted Platform'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>No prior public office COA/legislative record</span>
                      </>
                    )}
                  </div>

                  {/* Row 4: Editorial Verification Stamp & Coalition */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                    <span>{cand.party_or_coalition}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--status-verified)]">
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      Verified by Editorial Desk — {cand.last_verified_at}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {cand.dossier_items.length} published{' '}
                      {cand.dossier_items.length === 1 ? 'record' : 'records'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/candidate/${cand.slug}`}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-blue)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--accent-blue)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)]"
                  >
                    <span>Open Dossier</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('Lahug, Cebu City');
  const [locationResults, setLocationResults] = useState<LocationBarangay[]>([]);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('loc-cebu-lahug');
  const [candidateFilter, setCandidateFilter] = useState<CandidateFilter>('all');
  const [activeCampaignMode, setActiveCampaignMode] = useState<boolean>(true);
  const [ballot, setBallot] = useState<BallotLookupResult | null>(null);
  const [allCandidates, setAllCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    let active = true;
    searchLocations(searchQuery)
      .then((rows) => {
        if (active) setLocationResults(rows);
      })
      .catch(() => {
        if (active) setLocationResults([]);
      });
    return () => {
      active = false;
    };
  }, [searchQuery]);

  useEffect(() => {
    getAllPublishedCandidates()
      .then(setAllCandidates)
      .catch(() => {
        // Non-blocking for modal candidate picker
      });
  }, []);

  const loadBallot = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getBallotForLocation(selectedLocationId, {
        candidateType: candidateFilter,
        activeCampaignMode,
      });
      setBallot(res);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to load Barangay-to-Ballot records.'
      );
    } finally {
      setLoading(false);
    }
  }, [selectedLocationId, candidateFilter, activeCampaignMode]);

  useEffect(() => {
    loadBallot();
  }, [loadBallot]);

  const handleSelectLocation = (loc: LocationBarangay) => {
    setSelectedLocationId(loc.id);
    setSearchQuery(`${loc.barangay}, ${loc.city_municipality}`);
    setShowDropdown(false);
  };

  const handleQuickSelectLocation = async (locationId: string) => {
    setSelectedLocationId(locationId);
    setShowDropdown(false);
    const match = locationResults.find((l) => l.id === locationId);
    if (match) {
      setSearchQuery(`${match.barangay}, ${match.city_municipality}`);
      return;
    }
    try {
      const allLocs = await searchLocations('');
      const resolved = allLocs.find((l) => l.id === locationId);
      if (resolved) {
        setSearchQuery(`${resolved.barangay}, ${resolved.city_municipality}`);
      }
    } catch {
      // Fallback handled when ballot loads
    }
  };

  const ballotCounts = useMemo(() => {
    if (!ballot) {
      return { total: 0, pinned: 0, incumbents: 0, challengers: 0 };
    }
    const combined = [
      ...ballot.national,
      ...ballot.provincial,
      ...ballot.district,
      ...ballot.municipal,
    ];
    return {
      total: combined.length,
      pinned: combined.filter((c) => c.is_active_campaign_pinned).length,
      incumbents: combined.filter((c) => c.candidate_type === 'incumbent').length,
      challengers: combined.filter((c) => c.candidate_type === 'challenger').length,
    };
  }, [ballot]);

  return (
    <div className="space-y-10">
      {/* Hero & Barangay-to-Ballot Finder */}
      <section className="space-y-6 border-b border-[var(--border-hairline)] pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--text-secondary)]">
          <span>UN SDG #16: Peace, Justice &amp; Strong Institutions</span>
          <span aria-hidden="true">·</span>
          <span>May 8, 2028 Philippine Elections</span>
          <span aria-hidden="true">·</span>
          <span>Coverage: Cebu Province &amp; National Races</span>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <h1 className="max-w-3xl font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Barangay-to-Ballot Public Record Finder
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Enter your Barangay and City/Municipality to view an objective public record
              nutrition label of every verified National, Provincial, Congressional District, and
              Municipal candidate on your exact ballot—ordered strictly by ballot number with zero
              paid placements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSubmissionModalOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] cursor-pointer"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
              <span>Submit Missing Record or Correction</span>
            </button>
          </div>
        </div>

        {/* Operational Utility Ribbon (Direct Official Response Channel + Methodology Link) */}
        <div className="flex flex-col gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              Official Response &amp; Dispute Channel:
            </span>
            <a
              href="mailto:records@domain.ph?subject=Official%20Response%20%2F%20Record%20Clarification"
              className="inline-flex items-center gap-1.5 font-mono font-semibold text-[var(--accent-blue)] hover:underline"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>records@domain.ph</span>
            </a>
            <span aria-hidden="true">·</span>
            <span>48-hour Right-of-Reply &amp; clearance review (RA 10175)</span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/guide"
              className="font-semibold text-[var(--accent-blue)] whitespace-nowrap hover:underline"
            >
              User Guide &rarr;
            </Link>
            <span aria-hidden="true" className="text-[var(--text-secondary)]">·</span>
            <Link
              to="/charter"
              className="font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap hover:underline"
            >
              Editorial Charter
            </Link>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Barangay Autocomplete */}
            <div ref={searchContainerRef} className="relative lg:col-span-6">
              <label
                htmlFor="barangay-search"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Search Barangay, City/Municipality, or District (Cebu)
              </label>
              <div className="relative mt-1.5">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <input
                  id="barangay-search"
                  type="text"
                  role="combobox"
                  aria-expanded={showDropdown}
                  aria-autocomplete="list"
                  aria-controls="barangay-listbox"
                  value={searchQuery}
                  onFocus={() => setShowDropdown(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowDropdown(true);
                  }}
                  placeholder="Type Lahug, Guadalupe, Lawaan I, Mandaue, Liloan..."
                  className="w-full min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] pl-9 pr-10 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear barangay search"
                    onClick={() => {
                      setSearchQuery('');
                      setShowDropdown(true);
                    }}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {showDropdown && (
                <ul
                  id="barangay-listbox"
                  role="listbox"
                  aria-label="Matching Cebu barangays"
                  className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-md divide-y divide-[var(--border-hairline)]"
                >
                  {locationResults.length === 0 ? (
                    <li className="px-3.5 py-3 text-xs text-[var(--text-secondary)]">
                      No Cebu barangays match &ldquo;{searchQuery}&rdquo;. Current coverage includes
                      Cebu Province and National races, with additional provinces expanding ahead of
                      the Nov 2028 BSKE.
                    </li>
                  ) : (
                    locationResults.map((loc) => (
                      <li key={loc.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectLocation(loc)}
                          className="flex min-h-[44px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs hover:bg-[var(--bg-primary)] cursor-pointer"
                        >
                          <span className="truncate">
                            <span className="font-semibold text-[var(--text-primary)]">
                              Brgy. {loc.barangay}
                            </span>
                            <span className="text-[var(--text-secondary)]">
                              {' '}
                              · {loc.city_municipality}
                            </span>
                          </span>
                          <span className="font-mono text-[11px] text-[var(--accent-blue)] whitespace-nowrap shrink-0">
                            {loc.congressional_district}
                          </span>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              )}

              {/* Quick Sample Cebu Barangays */}
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[var(--text-secondary)]">
                <span>Quick select:</span>
                {QUICK_SAMPLE_LOCATIONS.map((item) => {
                  const active = selectedLocationId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleQuickSelectLocation(item.id)}
                      className={`rounded px-1.5 py-0.5 text-[11px] transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-primary)] font-semibold text-[var(--accent-blue)] underline underline-offset-4'
                          : 'hover:text-[var(--text-primary)] hover:underline underline-offset-4'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Incumbent vs Challenger Filter */}
            <div className="lg:col-span-3">
              <span className="block text-xs font-semibold text-[var(--text-primary)]">
                Incumbent vs. Challenger Filter
              </span>
              <div
                role="group"
                aria-label="Filter by Incumbent or Challenger"
                className="mt-1.5 grid grid-cols-3 gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-1"
              >
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'incumbent', label: 'Incumbent' },
                    { key: 'challenger', label: 'Challenger' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={candidateFilter === tab.key}
                    onClick={() => setCandidateFilter(tab.key)}
                    className={`min-h-[36px] rounded px-2 py-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      candidateFilter === tab.key
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-blue)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-[var(--text-secondary)]">
                {candidateFilter === 'challenger'
                  ? 'Showing first-time challenger profiles (public registries & platforms).'
                  : candidateFilter === 'incumbent'
                  ? 'Showing officials with COA, legislative, or LGU records.'
                  : 'Compare sitting officials and first-time challengers separately.'}
              </p>
            </div>

            {/* Active Campaign Mode Toggle */}
            <div className="lg:col-span-3">
              <span className="block text-xs font-semibold text-[var(--text-primary)]">
                COMELEC Campaign Window
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={activeCampaignMode}
                onClick={() => setActiveCampaignMode((prev) => !prev)}
                className={`mt-1.5 flex min-h-[44px] w-full items-center justify-between rounded-md border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeCampaignMode
                    ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/15 text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Pin
                    className={`h-3.5 w-3.5 shrink-0 ${
                      activeCampaignMode
                        ? 'text-[var(--accent-gold)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                    aria-hidden="true"
                  />
                  Active Campaign Mode
                </span>
                <span className="font-mono text-[11px] tabular-nums">
                  {activeCampaignMode ? 'PINNED' : 'OFF'}
                </span>
              </button>
              <p className="mt-2 text-[11px] text-[var(--text-secondary)]">
                {activeCampaignMode
                  ? 'Active local & national contenders pinned by strict ballot number.'
                  : 'Standard ballot order without active campaign highlighting.'}
              </p>
            </div>
          </div>

          {/* Resolved Barangay Hierarchy Strip */}
          {ballot?.location && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[var(--text-secondary)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
                <span className="font-semibold text-[var(--text-primary)]">
                  Brgy. {ballot.location.barangay}
                </span>
                <span aria-hidden="true">/</span>
                <span>{ballot.location.city_municipality}</span>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-[var(--accent-blue)]">
                  {ballot.location.congressional_district}
                </span>
                <span aria-hidden="true">/</span>
                <span>{ballot.location.province} Province</span>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                PSGC {ballot.location.psgc_code} · Zero Paid Placements · {ballotCounts.total}{' '}
                candidates resolved
              </span>
            </div>
          )}
        </div>

        {/* 4-Column Ballot Bracket Overview Strip */}
        {!loading && !error && ballot && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <a
              href="#bracket-national"
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-[var(--accent-blue)]"
            >
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                01. National Ballot
              </p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums text-[var(--text-primary)]">
                {ballot.national.length}
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">Pres, VP &amp; Senators</p>
            </a>
            <a
              href="#bracket-provincial"
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-[var(--accent-blue)]"
            >
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                02. Provincial Ballot
              </p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums text-[var(--text-primary)]">
                {ballot.provincial.length}
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {ballot.location?.province ?? 'Cebu'} Province
              </p>
            </a>
            <a
              href="#bracket-district"
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-[var(--accent-blue)]"
            >
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                03. Congressional District
              </p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums text-[var(--text-primary)]">
                {ballot.district.length}
              </p>
              <p className="truncate text-[11px] text-[var(--text-secondary)]">
                {ballot.location?.congressional_district ?? 'District Race'}
              </p>
            </a>
            <a
              href="#bracket-municipal"
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-[var(--accent-blue)]"
            >
              <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                04. City / Municipal Mayor
              </p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums text-[var(--text-primary)]">
                {ballot.municipal.length}
              </p>
              <p className="truncate text-[11px] text-[var(--text-secondary)]">
                {ballot.location?.city_municipality ?? 'LGU Race'}
              </p>
            </a>
          </div>
        )}
      </section>

      {/* Ballot Brackets */}
      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-md border border-[var(--accent-red)] bg-[var(--bg-surface)] p-6 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 text-[var(--text-primary)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-red)]" aria-hidden="true" />
            <div>
              <p className="font-semibold">Unable to resolve ballot data</p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadBallot}
            className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-blue)] whitespace-nowrap hover:border-[var(--accent-blue)] cursor-pointer sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry Lookup</span>
          </button>
        </div>
      ) : loading || !ballot ? (
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-sm text-[var(--text-secondary)]">
          Resolving Barangay-to-Ballot candidate brackets...
        </div>
      ) : (
        <div className="space-y-9">
          <BallotBracket
            id="bracket-national"
            title="01. National Positions"
            subtitle="President, Vice President & Senators"
            candidates={ballot.national}
            activeCampaignMode={activeCampaignMode}
            candidateFilter={candidateFilter}
            onResetFilter={() => setCandidateFilter('all')}
          />
          <BallotBracket
            id="bracket-provincial"
            title="02. Provincial Leadership"
            subtitle={`${ballot.location?.province ?? 'Cebu'} Province`}
            candidates={ballot.provincial}
            activeCampaignMode={activeCampaignMode}
            candidateFilter={candidateFilter}
            onResetFilter={() => setCandidateFilter('all')}
          />
          <BallotBracket
            id="bracket-district"
            title="03. Congressional District Representative"
            subtitle={ballot.location?.congressional_district ?? 'District Ballot'}
            candidates={ballot.district}
            activeCampaignMode={activeCampaignMode}
            candidateFilter={candidateFilter}
            onResetFilter={() => setCandidateFilter('all')}
          />
          <BallotBracket
            id="bracket-municipal"
            title="04. City / Municipal Mayoral Race"
            subtitle={ballot.location?.city_municipality ?? 'Local Government Unit'}
            candidates={ballot.municipal}
            activeCampaignMode={activeCampaignMode}
            candidateFilter={candidateFilter}
            onResetFilter={() => setCandidateFilter('all')}
          />
        </div>
      )}

      {/* Official Response Channel & Source-Verified Community Safeguards */}
      <section className="grid grid-cols-1 gap-6 border-t border-[var(--border-hairline)] pt-8 md:grid-cols-2">
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Scale className="h-4 w-4 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
            <span>Right of Reply &amp; Fair-Report Standards (RA 10175)</span>
          </div>
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Official Response &amp; Dispute Channel
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Featured public servants, electoral candidates, and authorized legal counsel may submit
            lifted COA notices, dismissed Ombudsman or court clearances, and formal Right-of-Reply
            statements. Verified updates are appended directly to the dossier within 48 hours.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="mailto:records@domain.ph?subject=Official%20Response%20%2F%20Record%20Clarification"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[var(--accent-blue)] bg-[var(--bg-primary)] px-4 py-2 font-mono text-xs font-semibold text-[var(--accent-blue)] whitespace-nowrap transition-colors hover:bg-[var(--accent-blue)] hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>records@domain.ph</span>
            </a>
            <Link
              to="/compare"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)]"
            >
              <span>Compare Same-Seat Candidates</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <CheckCircle2 className="h-4 w-4 text-[var(--status-verified)] shrink-0" aria-hidden="true" />
            <span>Source-Backed Community Participation</span>
          </div>
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Source-Verified Corrections &amp; Zero Star Ratings
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Open comment threads and 1–5 star ratings are excluded to prevent coordinated spam and
            harassment. Citizens may propose missing public records or factual corrections only with
            a verifiable <span className="font-mono text-xs">https://</span> primary source URL and
            a neutral summary under 280 characters for Editorial Desk review.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setSubmissionModalOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] cursor-pointer"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
              <span>Submit Missing Record or Correction</span>
            </button>
            <Link
              to="/charter"
              className="text-xs font-semibold text-[var(--accent-blue)] whitespace-nowrap hover:underline"
            >
              View Independence Charter
            </Link>
          </div>
        </div>
      </section>

      <CommunitySubmissionModal
        isOpen={submissionModalOpen}
        onClose={() => setSubmissionModalOpen(false)}
        candidates={allCandidates}
      />
    </div>
  );
}
