import {
  AlertCircle,
  ArrowRight,
  FilePlus2,
  Mail,
  MapPin,
  Pin,
  RotateCcw,
  Search,
  User,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CommunitySubmissionModal } from '../components/CommunitySubmissionModal';
import {
  getAllPublishedCandidates,
  getBallotForLocation,
  searchLocations,
} from '../lib/api';
import {
  getCandidateElectionMeta,
  hasAnyActiveCampaignWindow,
  isCandidateCampaignActive,
} from '../lib/electionCycle';
import { Link, useRouter } from '../lib/router';
import type { BallotLookupResult, Candidate, LocationBarangay } from '../types';

type CandidateFilter = 'all' | 'incumbent' | 'challenger';

function BallotBracket({
  id,
  title,
  subtitle,
  candidates,
  activeCampaignMode,
  candidateFilter,
  onResetFilter,
  headerAction,
}: {
  id: string;
  title: string;
  subtitle: string;
  candidates: Candidate[];
  activeCampaignMode: boolean;
  candidateFilter: CandidateFilter;
  onResetFilter: () => void;
  headerAction?: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4">
      <div className="flex flex-col gap-2 border-b border-[var(--border-hairline)] pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{title}</h2>
          <span className="text-sm text-[var(--text-secondary)] tabular-nums">
            {subtitle} · {candidates.length} {candidates.length === 1 ? 'candidate' : 'candidates'}
          </span>
        </div>
        {headerAction}
      </div>

      {candidates.length === 0 ? (
        <div className="flex flex-col gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <span>
            No published{' '}
            {candidateFilter === 'all' ? '' : `${candidateFilter} `}
            candidates match this race yet for the selected locality.
          </span>
          {candidateFilter !== 'all' && (
            <button
              type="button"
              onClick={onResetFilter}
              className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-blue)] whitespace-nowrap hover:border-[var(--accent-blue)] cursor-pointer sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show All Candidates</span>
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {candidates.map((cand) => {
            const isPinned = activeCampaignMode && isCandidateCampaignActive(cand);
            const tier1Count =
              cand.challenger_records?.filter((r) => r.tier === 1).length ?? 0;
            const electionMeta = getCandidateElectionMeta(cand);

            return (
              <div
                key={cand.id}
                className={`flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between ${
                  isPinned ? 'bg-[var(--accent-gold)]/10 dark:bg-[var(--accent-gold)]/6' : ''
                }`}
              >
                <div className="min-w-0 space-y-2">
                  {/* Row 1: Ballot Number, Office, and Track - clean and unrepeated */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--text-secondary)]">
                    <span className="font-mono font-bold text-[var(--text-primary)]">
                      Ballot #{cand.ballot_number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{cand.office_sought}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[var(--text-primary)]">{cand.party_or_coalition}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        cand.candidate_type === 'incumbent'
                          ? 'font-semibold text-[var(--accent-blue)]'
                          : 'font-semibold text-[var(--text-secondary)]'
                      }
                    >
                      {cand.candidate_type === 'incumbent'
                        ? 'Incumbent'
                        : 'Challenger'}
                    </span>
                    {isPinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                          <Pin
                            className="h-3.5 w-3.5 text-[var(--accent-gold)]"
                            aria-hidden="true"
                          />
                          <span>Pinned</span>
                        </span>
                      </>
                    )}
                  </div>

                  {/* Row 2: Candidate Name & Election Cycle */}
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                      <Link
                        to={`/candidate/${cand.slug}`}
                        className="hover:text-[var(--accent-blue)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)]"
                      >
                        {cand.full_name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {electionMeta.shortLabel}
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                      {electionMeta.shortPositions}
                    </p>
                  </div>

                  {/* Row 3: Nutrition Label Metrics in comfortable text-sm */}
                  <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-sm text-[var(--text-secondary)] tabular-nums">
                    {cand.candidate_type === 'incumbent' ? (
                      <>
                        <span>
                          Promises:{' '}
                          <strong className="font-semibold text-[var(--text-primary)]">
                            {cand.summary_metrics.promises_completed}/
                            {cand.summary_metrics.promises_total}
                          </strong>{' '}
                          done
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Projects:{' '}
                          <strong className="font-semibold text-[var(--text-primary)]">
                            {cand.summary_metrics.projects_completed}
                          </strong>{' '}
                          done, {cand.summary_metrics.projects_active} active
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            cand.summary_metrics.coa_flags_count > 0
                              ? 'font-semibold text-[var(--accent-red)]'
                              : 'font-medium text-[var(--status-verified)]'
                          }
                        >
                          {cand.summary_metrics.coa_flags_count === 0
                            ? '0 COA Flags'
                            : `${cand.summary_metrics.coa_flags_count} COA Flags`}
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
                        <span>Platform proposals &amp; bio on file</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    to={`/candidate/${cand.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-blue)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--accent-blue)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue)]"
                  >
                    <span>View Dossier</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
  const { navigate } = useRouter();
  const [searchQuery, setSearchQuery] = useState('Lahug, Cebu City');
  const [locationResults, setLocationResults] = useState<LocationBarangay[]>([]);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('loc-cebu-lahug');
  const [candidateFilter, setCandidateFilter] = useState<CandidateFilter>('all');
  const [activeCampaignMode, setActiveCampaignMode] = useState<boolean>(() =>
    hasAnyActiveCampaignWindow()
  );
  const [ballot, setBallot] = useState<BallotLookupResult | null>(null);
  const [allCandidates, setAllCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const selectedLocationLabel = useMemo(() => {
    if (!ballot?.location) return 'Lahug, Cebu City';
    return `${ballot.location.barangay}, ${ballot.location.city_municipality}`;
  }, [ballot]);

  const isViewingSelectedLocation = useMemo(
    () => searchQuery.trim().toLowerCase() === selectedLocationLabel.toLowerCase(),
    [searchQuery, selectedLocationLabel]
  );

  const candidateResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allCandidates;
    if (isViewingSelectedLocation) return [];
    return allCandidates.filter(
      (c) =>
        c.full_name.toLowerCase().includes(q) ||
        c.ballot_name.toLowerCase().includes(q) ||
        c.office_sought.toLowerCase().includes(q) ||
        c.party_or_coalition.toLowerCase().includes(q)
    );
  }, [allCandidates, searchQuery, isViewingSelectedLocation]);

  const showCandidateSearchSection =
    !isViewingSelectedLocation &&
    searchQuery.trim().length > 0 &&
    candidateResults.length > 0;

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
    const effectiveQuery = isViewingSelectedLocation ? '' : searchQuery;
    searchLocations(effectiveQuery)
      .then((rows) => {
        if (active) setLocationResults(rows);
      })
      .catch(() => {
        if (active) setLocationResults([]);
      });
    return () => {
      active = false;
    };
  }, [searchQuery, isViewingSelectedLocation]);

  useEffect(() => {
    getAllPublishedCandidates()
      .then(setAllCandidates)
      .catch(() => {
        // Non-blocking for modal candidate picker & search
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

  const handleSelectCandidate = (cand: Candidate) => {
    setShowDropdown(false);
    navigate(`/candidate/${cand.slug}`);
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
      pinned: combined.filter((c) => isCandidateCampaignActive(c)).length,
      incumbents: combined.filter((c) => c.candidate_type === 'incumbent').length,
      challengers: combined.filter((c) => c.candidate_type === 'challenger').length,
    };
  }, [ballot]);

  return (
    <div className="space-y-12">
      {/* Hero & Barangay-to-Ballot Finder */}
      <section className="space-y-7 border-b border-[var(--border-hairline)] pb-10">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <h1 className="max-w-3xl font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Barangay-to-Ballot Finder
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
              Enter your Barangay, City, or a Candidate&rsquo;s name to view verified public records on your ballot.
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              <strong className="font-semibold text-[var(--text-primary)]">
                May 12, 2025 Elections (Completed)
              </strong>
              <span aria-hidden="true"> · </span>
              <span>Active campaigns appear only when officially announced and within campaign period</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSubmissionModalOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] cursor-pointer"
            >
              <FilePlus2 className="h-4 w-4 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
              <span>Submit Correction</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Barangay or Candidate Autocomplete */}
            <div ref={searchContainerRef} className="relative lg:col-span-6">
              <label
                htmlFor="barangay-search"
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                Barangay, City, or Candidate
              </label>
              <div className="relative mt-2">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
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
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (candidateResults.length === 1 && locationResults.length === 0) {
                        handleSelectCandidate(candidateResults[0]);
                      } else if (locationResults.length === 1 && candidateResults.length === 0) {
                        handleSelectLocation(locationResults[0]);
                      } else {
                        setShowDropdown(false);
                      }
                    }
                  }}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowDropdown(true);
                  }}
                  placeholder="Type Lahug, Cebu City, Hontiveros, Garcia..."
                  className="w-full min-h-[46px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] pl-10 pr-10 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchQuery('');
                      setShowDropdown(true);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {showDropdown && (
                <ul
                  id="barangay-listbox"
                  role="listbox"
                  aria-label="Matching barangays and candidates"
                  className="absolute z-30 mt-1.5 max-h-80 w-full overflow-y-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-md divide-y divide-[var(--border-hairline)]"
                >
                  {candidateResults.length === 0 && locationResults.length === 0 ? (
                    <li className="px-4 py-3 text-sm text-[var(--text-secondary)]">
                      No matching barangays or candidates found for &ldquo;{searchQuery}&rdquo;.
                    </li>
                  ) : (
                    <>
                      {candidateResults.length > 0 && (
                        <>
                          <li
                            role="presentation"
                            className="bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                          >
                            Candidates ({candidateResults.length})
                          </li>
                          {candidateResults.slice(0, 6).map((cand) => (
                            <li key={cand.id}>
                              <button
                                type="button"
                                onClick={() => handleSelectCandidate(cand)}
                                className="flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm hover:bg-[var(--bg-primary)] cursor-pointer"
                              >
                                <span className="flex min-w-0 items-center gap-2.5">
                                  <User
                                    className="h-4 w-4 shrink-0 text-[var(--accent-blue)]"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">
                                    <span className="font-semibold text-[var(--text-primary)]">
                                      {cand.full_name}
                                    </span>
                                    <span className="text-[var(--text-secondary)]">
                                      {' '}
                                      · {cand.office_sought}
                                    </span>
                                  </span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 font-mono text-sm text-[var(--accent-blue)] whitespace-nowrap shrink-0">
                                  <span>Ballot #{cand.ballot_number}</span>
                                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </span>
                              </button>
                            </li>
                          ))}
                        </>
                      )}

                      {locationResults.length > 0 && (
                        <>
                          <li
                            role="presentation"
                            className="bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
                          >
                            Barangays &amp; Cities ({locationResults.length})
                          </li>
                          {locationResults.map((loc) => (
                            <li key={loc.id}>
                              <button
                                type="button"
                                onClick={() => handleSelectLocation(loc)}
                                className="flex min-h-[44px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm hover:bg-[var(--bg-primary)] cursor-pointer"
                              >
                                <span className="flex min-w-0 items-center gap-2.5">
                                  <MapPin
                                    className="h-4 w-4 shrink-0 text-[var(--accent-blue)]"
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">
                                    <span className="font-semibold text-[var(--text-primary)]">
                                      Brgy. {loc.barangay}
                                    </span>
                                    <span className="text-[var(--text-secondary)]">
                                      {' '}
                                      · {loc.city_municipality}
                                    </span>
                                  </span>
                                </span>
                                <span className="font-mono text-sm text-[var(--accent-blue)] whitespace-nowrap shrink-0">
                                  {loc.congressional_district}
                                </span>
                              </button>
                            </li>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </ul>
              )}
            </div>

            {/* Incumbent vs Challenger Filter */}
            <div className="lg:col-span-3">
              <span className="block text-sm font-semibold text-[var(--text-primary)]">
                Filter Candidates
              </span>
              <div
                role="group"
                aria-label="Filter by Incumbent or Challenger"
                className="mt-2 grid grid-cols-3 gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-1"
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
                    className={`min-h-[38px] rounded px-2 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      candidateFilter === tab.key
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-blue)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Campaign Mode Toggle */}
            <div className="lg:col-span-3">
              <span className="block text-sm font-semibold text-[var(--text-primary)]">
                Campaign Pinning
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={activeCampaignMode}
                onClick={() => setActiveCampaignMode((prev) => !prev)}
                className={`mt-2 flex min-h-[46px] w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                  activeCampaignMode
                    ? 'border-[var(--accent-gold)] bg-[var(--accent-gold)]/15 text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)]'
                }`}
              >
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <Pin
                    className={`h-4 w-4 shrink-0 ${
                      activeCampaignMode
                        ? 'text-[var(--accent-gold)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                    aria-hidden="true"
                  />
                  Active Mode
                </span>
                <span className="font-mono text-sm tabular-nums">
                  {activeCampaignMode ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </div>

          {/* Resolved Barangay Hierarchy Strip */}
          {ballot?.location && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4 text-sm">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[var(--text-secondary)]">
                <MapPin className="h-4 w-4 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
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
              <span className="font-mono text-sm tabular-nums text-[var(--text-secondary)]">
                {ballotCounts.total} {ballotCounts.total === 1 ? 'candidate' : 'candidates'}
              </span>
            </div>
          )}
        </div>

        {/* 4-Column Ballot Bracket Overview Strip */}
        {!loading && !error && ballot && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <a
              href="#bracket-national"
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 transition-colors hover:border-[var(--accent-blue)]"
            >
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                01. National
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {ballot.national.length}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Pres, VP &amp; Senators</p>
            </a>
            <a
              href="#bracket-provincial"
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 transition-colors hover:border-[var(--accent-blue)]"
            >
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                02. Provincial
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {ballot.provincial.length}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {ballot.location?.province ?? 'Cebu'} Province
              </p>
            </a>
            <a
              href="#bracket-district"
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 transition-colors hover:border-[var(--accent-blue)]"
            >
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                03. District
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {ballot.district.length}
              </p>
              <p className="mt-1 truncate text-sm text-[var(--text-secondary)]">
                {ballot.location?.congressional_district ?? 'District Race'}
              </p>
            </a>
            <a
              href="#bracket-municipal"
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 transition-colors hover:border-[var(--accent-blue)]"
            >
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                04. Mayor
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {ballot.municipal.length}
              </p>
              <p className="mt-1 truncate text-sm text-[var(--text-secondary)]">
                {ballot.location?.city_municipality ?? 'LGU Race'}
              </p>
            </a>
          </div>
        )}
      </section>

      {showCandidateSearchSection && (
        <BallotBracket
          id="candidate-search-results"
          title={`Matching Candidates for “${searchQuery.trim()}”`}
          subtitle="All Matching Jurisdictions"
          candidates={candidateResults}
          activeCampaignMode={activeCampaignMode}
          candidateFilter="all"
          onResetFilter={() => setSearchQuery(selectedLocationLabel)}
          headerAction={
            <button
              type="button"
              onClick={() => setSearchQuery(selectedLocationLabel)}
              className="inline-flex min-h-[38px] items-center gap-1.5 self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)] cursor-pointer sm:self-auto"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Search</span>
            </button>
          }
        />
      )}

      {/* Ballot Brackets */}
      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-[var(--accent-red)] bg-[var(--bg-surface)] p-6 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 text-[var(--text-primary)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-red)]" aria-hidden="true" />
            <div>
              <p className="font-semibold">Unable to resolve ballot data</p>
              <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadBallot}
            className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-blue)] whitespace-nowrap hover:border-[var(--accent-blue)] cursor-pointer sm:self-auto"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : loading || !ballot ? (
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-sm text-[var(--text-secondary)]">
          Loading candidates for your ballot...
        </div>
      ) : (
        <div className="space-y-11">
          <BallotBracket
            id="bracket-national"
            title="01. National Positions"
            subtitle="President, Vice President & Senators · May 12, 2025 Race (Completed)"
            candidates={ballot.national}
            activeCampaignMode={activeCampaignMode}
            candidateFilter={candidateFilter}
            onResetFilter={() => setCandidateFilter('all')}
          />
          <BallotBracket
            id="bracket-provincial"
            title="02. Provincial Leadership"
            subtitle={`${ballot.location?.province ?? 'Cebu'} Province · May 12, 2025 Race (Completed)`}
            candidates={ballot.provincial}
            activeCampaignMode={activeCampaignMode}
            candidateFilter={candidateFilter}
            onResetFilter={() => setCandidateFilter('all')}
          />
          <BallotBracket
            id="bracket-district"
            title="03. Congressional District Representative"
            subtitle={`${ballot.location?.congressional_district ?? 'District Ballot'} · May 12, 2025 Race (Completed)`}
            candidates={ballot.district}
            activeCampaignMode={activeCampaignMode}
            candidateFilter={candidateFilter}
            onResetFilter={() => setCandidateFilter('all')}
          />
          <BallotBracket
            id="bracket-municipal"
            title="04. City / Municipal Mayoral Race"
            subtitle={`${ballot.location?.city_municipality ?? 'Local Government Unit'} · May 12, 2025 Race (Completed)`}
            candidates={ballot.municipal}
            activeCampaignMode={activeCampaignMode}
            candidateFilter={candidateFilter}
            onResetFilter={() => setCandidateFilter('all')}
          />
        </div>
      )}

      {/* Official Response Channel & Source-Verified Community Safeguards */}
      <section className="grid grid-cols-1 gap-6 border-t border-[var(--border-hairline)] pt-10 md:grid-cols-2">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Official Response Channel
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Candidates and legal counsel may submit lifted COA notices, court clearances, and formal
            Right-of-Reply statements for verification within 48 hours.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="mailto:records@domain.ph?subject=Official%20Response%20%2F%20Record%20Clarification"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--accent-blue)] bg-[var(--bg-primary)] px-4 py-2 font-mono text-sm font-semibold text-[var(--accent-blue)] whitespace-nowrap transition-colors hover:bg-[var(--accent-blue)] hover:text-white"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>records@domain.ph</span>
            </a>
            <Link
              to="/compare"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)]"
            >
              <span>Compare Candidates</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Source-Verified Corrections
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Submit missing public records or corrections backed by a verifiable{' '}
            <span className="font-mono">https://</span> primary source URL for Editorial Desk review.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => setSubmissionModalOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] cursor-pointer"
            >
              <FilePlus2 className="h-4 w-4 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
              <span>Submit Correction</span>
            </button>
            <Link
              to="/guide"
              className="text-sm font-semibold text-[var(--accent-blue)] whitespace-nowrap hover:underline"
            >
              Read User Guide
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
