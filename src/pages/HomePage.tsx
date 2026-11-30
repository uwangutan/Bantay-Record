import { ArrowRight, CheckCircle2, FileText, MapPin, Scale, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getAllPublishedCandidates, getEditorialQueue, searchLocations } from '../lib/api';
import { Link } from '../lib/router';
import type { Candidate, LocationBarangay } from '../types';

export function HomePage() {
  const [locations, setLocations] = useState<LocationBarangay[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [draftCount, setDraftCount] = useState(0);
  const [submissionCount, setSubmissionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const [locs, cands, queue] = await Promise.all([
        searchLocations(''),
        getAllPublishedCandidates(),
        getEditorialQueue(),
      ]);
      if (!active) return;
      setLocations(locs);
      setCandidates(cands);
      setDraftCount(queue.draftItems.length);
      setSubmissionCount(queue.communitySubmissions.length);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-10">
      {/* Operational Ribbon */}
      <section className="border-b border-[var(--border-hairline)] pb-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--text-secondary)]">
          <span>UN SDG #16: Peace, Justice &amp; Strong Institutions</span>
          <span aria-hidden="true">·</span>
          <span>May 8, 2028 Philippine Elections</span>
          <span aria-hidden="true">·</span>
          <span>Pilot Province: Cebu + Top National Races</span>
        </div>

        <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Objective Public Record &amp; Voter Intelligence Platform
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
          Barebones, citation-locked candidate dossiers compiled from COA annual audit reports,
          legislative trackers, COMELEC filings, and archived transparency portals—paired with
          neutral Context Tags and human editorial verification.
        </p>

        {/* Civic Design System & Theme Verification Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">Pilot Barangays</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {loading ? '—' : locations.length}
            </p>
            <p className="mt-1 text-xs text-[var(--accent-blue)]">Cebu Province</p>
          </div>
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">Published Dossiers</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {loading ? '—' : candidates.length}
            </p>
            <p className="mt-1 text-xs text-[var(--status-verified)]">Editorial Lock Active</p>
          </div>
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">Pending AI Drafts</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {loading ? '—' : draftCount}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Held in /admin/desk</p>
          </div>
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">Community Queue</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {loading ? '—' : submissionCount}
            </p>
            <p className="mt-1 text-xs text-[var(--accent-red)]">URL-Gated Notes</p>
          </div>
        </div>
      </section>

      {/* Civic Palette & Token Reference + Sample Routes */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Mock Data Layer — Pilot Candidate Preview
            </h2>
            <span className="text-xs text-[var(--text-secondary)]">
              Stage 2 Gate 1 Foundation
            </span>
          </div>

          <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {candidates.slice(0, 5).map((cand) => (
              <div
                key={cand.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
                    <span className="font-mono tabular-nums text-[var(--text-primary)]">
                      #{cand.ballot_number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{cand.office_sought}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        cand.candidate_type === 'incumbent'
                          ? 'font-medium text-[var(--accent-blue)]'
                          : 'font-medium text-[var(--text-primary)]'
                      }
                    >
                      {cand.candidate_type === 'incumbent' ? 'Incumbent' : 'Challenger (2-Tier)'}
                    </span>
                  </div>
                  <p className="mt-1 font-display text-base font-semibold text-[var(--text-primary)]">
                    {cand.full_name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {cand.party_or_coalition}
                    {cand.city_municipality
                      ? ` · ${cand.city_municipality}`
                      : cand.congressional_district
                        ? ` · ${cand.congressional_district}`
                        : cand.province
                          ? ` · ${cand.province} Province`
                          : ' · National Ballot'}
                  </p>
                </div>

                <Link
                  to={`/candidate/${cand.slug}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-blue)] whitespace-nowrap shrink-0 transition-colors hover:border-[var(--accent-blue)] sm:self-center"
                >
                  <span>Inspect Dossier</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Minimalist Civic Design Tokens
          </h2>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Toggle Light Mode and Dark Mode in the top navigation bar to verify contrast and
              token parity across surfaces, hairline dividers, and civic accents.
            </p>

            <div className="grid grid-cols-1 gap-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-4 w-4 rounded-sm border border-[var(--border-hairline)] bg-[var(--accent-blue)]"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[var(--text-primary)]">Civic Blue</span>
                </div>
                <span className="font-mono text-[var(--text-secondary)]">
                  #0038A8 / #3B82F6
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-4 w-4 rounded-sm border border-[var(--border-hairline)] bg-[var(--accent-red)]"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[var(--text-primary)]">Audit Red</span>
                </div>
                <span className="font-mono text-[var(--text-secondary)]">
                  #CE1126 / #EF4444
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-4 w-4 rounded-sm border border-[var(--border-hairline)] bg-[var(--accent-gold)]"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[var(--text-primary)]">Campaign Gold</span>
                </div>
                <span className="font-mono text-[var(--text-secondary)]">
                  #FCD116 / #FACC15
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-4 w-4 rounded-sm border border-[var(--border-hairline)] bg-[var(--status-verified)]"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[var(--text-primary)]">Verified Green</span>
                </div>
                <span className="font-mono text-[var(--text-secondary)]">
                  #15803D / #22C55E
                </span>
              </div>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-4 space-y-2 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
                <span>Next Gate: Barangay-to-Ballot Search &amp; Active Campaign Pinning</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
                <span>Dossier Route: 4-Section Incumbent &amp; 2-Tier Challenger Views</span>
              </div>
              <div className="flex items-center gap-2">
                <Scale className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
                <span>Compare Route: Side-by-Side Candidate Matrix</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-3.5 w-3.5 text-[var(--status-verified)] shrink-0" aria-hidden="true" />
                <span>Editorial Desk: Gemini Structured Output + Wayback Archiving</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-verified)] shrink-0" aria-hidden="true" />
                <span>RA 10175 Safe Harbor &amp; Official Response Channel Wired</span>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
