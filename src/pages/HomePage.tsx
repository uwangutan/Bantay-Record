import {
  ArrowRight,
  CheckCircle2,
  FilePlus2,
  MapPin,
  Pin,
  Search,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CommunitySubmissionModal } from '../components/CommunitySubmissionModal';
import {
  getAllPublishedCandidates,
  getBallotForLocation,
  searchLocations,
} from '../lib/api';
import { Link } from '../lib/router';
import type { BallotLookupResult, Candidate, LocationBarangay } from '../types';

type CandidateFilter = 'all' | 'incumbent' | 'challenger';

function BallotBracket({
  title,
  subtitle,
  candidates,
  activeCampaignMode,
}: {
  title: string;
  subtitle: string;
  candidates: Candidate[];
  activeCampaignMode: boolean;
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-2 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">{title}</h2>
        <span className="text-xs text-[var(--text-secondary)]">
          {subtitle} · {candidates.length} {candidates.length === 1 ? 'candidate' : 'candidates'}
        </span>
      </div>

      {candidates.length === 0 ? (
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-xs text-[var(--text-secondary)]">
          No published candidates match the current filter in this ballot bracket.
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {candidates.map((cand) => {
            const isPinned = activeCampaignMode && cand.is_active_campaign_pinned;
            return (
              <div
                key={cand.id}
                className={`flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between ${
                  isPinned ? 'bg-[var(--accent-gold)]/8 dark:bg-[var(--accent-gold)]/5' : ''
                }`}
              >
                <div className="min-w-0 space-y-1.5">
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
                        ? 'Incumbent'
                        : 'Challenger (2-Tier)'}
                    </span>
                    {isPinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
                          <Pin
                            className="h-3 w-3 text-[var(--accent-gold)]"
                            aria-hidden="true"
                          />
                          Active Campaign Pin
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                      {cand.full_name}
                    </h3>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {cand.ballot_name}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                    <span>{cand.party_or_coalition}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[var(--status-verified)]">
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      Verified {cand.last_verified_at}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {cand.dossier_items.length} published{' '}
                      {cand.dossier_items.length === 1 ? 'record' : 'records'}
                    </span>
                    {cand.summary_metrics.coa_flags_count > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[var(--accent-red)] tabular-nums">
                          {cand.summary_metrics.coa_flags_count} COA Audit Flag
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/candidate/${cand.slug}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-blue)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)]"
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
  const [searchQuery, setSearchQuery] = useState('');
  const [locationResults, setLocationResults] = useState<LocationBarangay[]>([]);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('loc-cebu-lahug');
  const [candidateFilter, setCandidateFilter] = useState<CandidateFilter>('all');
  const [activeCampaignMode, setActiveCampaignMode] = useState<boolean>(true);
  const [ballot, setBallot] = useState<BallotLookupResult | null>(null);
  const [allCandidates, setAllCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);

  useEffect(() => {
    searchLocations(searchQuery).then(setLocationResults);
  }, [searchQuery]);

  useEffect(() => {
    getAllPublishedCandidates().then(setAllCandidates);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getBallotForLocation(selectedLocationId, {
      candidateType: candidateFilter,
      activeCampaignMode,
    }).then((res) => {
      if (!active) return;
      setBallot(res);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedLocationId, candidateFilter, activeCampaignMode]);

  const handleSelectLocation = (loc: LocationBarangay) => {
    setSelectedLocationId(loc.id);
    setSearchQuery(`${loc.barangay}, ${loc.city_municipality}`);
    setShowDropdown(false);
  };

  return (
    <div className="space-y-8">
      {/* Hero & Barangay-to-Ballot Search */}
      <section className="border-b border-[var(--border-hairline)] pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--text-secondary)]">
          <span>UN SDG #16: Peace, Justice &amp; Strong Institutions</span>
          <span aria-hidden="true">·</span>
          <span>May 8, 2028 Philippine Elections</span>
          <span aria-hidden="true">·</span>
          <span>Pilot Province: Cebu + National Ballot</span>
        </div>

        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="max-w-3xl font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Barangay-to-Ballot Public Record Finder
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Select your Barangay and City/Municipality to map directly to the National,
              Provincial, Congressional District, and Municipal candidates on your exact ballot—in
              strict ballot order without paid placements.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSubmissionModalOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] cursor-pointer lg:self-end"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
            <span>Submit Missing Record or Correction</span>
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mt-6 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Barangay Autocomplete */}
            <div className="relative lg:col-span-6">
              <label
                htmlFor="barangay-search"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Search Barangay, City/Municipality, or District (Cebu Pilot)
              </label>
              <div className="relative mt-1.5">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <input
                  id="barangay-search"
                  type="text"
                  value={searchQuery}
                  onFocus={() => setShowDropdown(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowDropdown(true);
                  }}
                  placeholder="Try Lahug, Guadalupe, Lawaan I, Talamban, or Talisay City..."
                  className="w-full min-h-[44px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] pl-9 pr-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
                />
              </div>

              {showDropdown && locationResults.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Matching Cebu barangays"
                  className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-md divide-y divide-[var(--border-hairline)]"
                >
                  {locationResults.map((loc) => (
                    <li key={loc.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectLocation(loc)}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs hover:bg-[var(--bg-primary)] cursor-pointer"
                      >
                        <span>
                          <span className="font-semibold text-[var(--text-primary)]">
                            Brgy. {loc.barangay}
                          </span>
                          <span className="text-[var(--text-secondary)]">
                            {' '}
                            · {loc.city_municipality}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] text-[var(--accent-blue)]">
                          {loc.congressional_district}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Incumbent vs Challenger Filter */}
            <div className="lg:col-span-3">
              <span className="block text-xs font-semibold text-[var(--text-primary)]">
                Candidate Track Filter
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
                    onClick={() => setCandidateFilter(tab.key)}
                    className={`min-h-[34px] rounded px-2 py-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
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
                    className={`h-3.5 w-3.5 ${
                      activeCampaignMode ? 'text-[var(--accent-gold)]' : 'text-[var(--text-secondary)]'
                    }`}
                    aria-hidden="true"
                  />
                  Active Campaign Mode
                </span>
                <span className="font-mono text-[11px]">
                  {activeCampaignMode ? 'PINNED' : 'OFF'}
                </span>
              </button>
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
                PSGC {ballot.location.psgc_code} · Strict Ballot Order
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Ballot Brackets */}
      {loading || !ballot ? (
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-sm text-[var(--text-secondary)]">
          Resolving Barangay-to-Ballot candidate brackets...
        </div>
      ) : (
        <div className="space-y-8">
          <BallotBracket
            title="01. National Positions"
            subtitle="President, Vice President & Senators"
            candidates={ballot.national}
            activeCampaignMode={activeCampaignMode}
          />
          <BallotBracket
            title="02. Provincial Leadership"
            subtitle={`${ballot.location?.province ?? 'Cebu'} Province`}
            candidates={ballot.provincial}
            activeCampaignMode={activeCampaignMode}
          />
          <BallotBracket
            title="03. Congressional District Representative"
            subtitle={ballot.location?.congressional_district ?? 'District Ballot'}
            candidates={ballot.district}
            activeCampaignMode={activeCampaignMode}
          />
          <BallotBracket
            title="04. City / Municipal Mayoral Race"
            subtitle={ballot.location?.city_municipality ?? 'Local Government Unit'}
            candidates={ballot.municipal}
            activeCampaignMode={activeCampaignMode}
          />
        </div>
      )}

      <CommunitySubmissionModal
        isOpen={submissionModalOpen}
        onClose={() => setSubmissionModalOpen(false)}
        candidates={allCandidates}
      />
    </div>
  );
}
