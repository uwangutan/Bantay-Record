import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Lock,
  Mail,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getCharterData } from '../lib/api';
import { Link } from '../lib/router';
import type { ContextTagDefinition, DonorLedgerEntry } from '../types';

const GOVERNANCE_PILLARS = [
  {
    index: '01.',
    title: 'Zero Political Ads, Sponsorships, or Paid Rankings',
    body: 'BantayRecord strictly prohibits campaign advertising, candidate sponsorships, boosted ballot placements, or paid profile edits. Candidates appear strictly in official COMELEC ballot order during active campaign windows.',
  },
  {
    index: '02.',
    title: 'Two-Writer Peer Verification, Pen-Name Privacy & Role Controls',
    body: 'Public registration is disabled. Accredited editors register their verified legal names internally while optionally displaying a Pen Name publicly. Sensitive or defamation-risk records (active COA Audit Flags, Ombudsman/court cases, audit controversies) and deletions of existing published records cannot be self-verified and require confirmation from at least one other writer, who appears publicly as "Reviewed by".',
  },
  {
    index: '03.',
    title: 'Neutral Attribution & Plain-Language Standards (RA 10175)',
    body: 'All audit findings, legislative delays, court filings, Highlight-to-Explain definitions, and plain-language summaries are attributed directly to their issuing institution. Speculative commentary and loaded adjectives are stripped before publication.',
  },
  {
    index: '04.',
    title: 'Official Response Channel & 48-Hour Review',
    body: 'Any sitting official, challenger, or legal representative may submit formal clarifications, lifted COA Notices of Settlement (NSSDC), or dismissed Ombudsman/court resolutions via records@domain.ph for verification and dossier attachment within 48 hours.',
  },
  {
    index: '05.',
    title: 'Source-Verified Community Corrections',
    body: 'Open comment sections and 1–5 star ratings are excluded to prevent coordinated manipulation. Community members may only submit missing records or corrections backed by a verifiable public https:// primary link and a neutral summary under 280 characters; sensitive audit/legal submissions stage as drafts for two-writer review.',
  },
  {
    index: '06.',
    title: 'Dual-Date Provenance & Permanent Wayback Archiving',
    body: 'Every published record separates when an event occurred ("Occurred") from when editors last verified it ("Edited"), and pairs each primary link with an Internet Archive Wayback Machine snapshot (including Wayback fallback scraping) to prevent link rot.',
  },
];

const AI_ENGINE_SPECS = [
  { label: 'Drafting Paths', value: 'Human-written manual drafts & grounded AI extraction' },
  { label: 'Source Parsing', value: 'Live HTML/PDF ingestion with Wayback Machine fallback' },
  { label: 'Citation & Date Lock', value: 'Anchored to primary URL with separate Occurred & Edited dates' },
  { label: 'Two-Writer Safeguard', value: 'No self-verification on COA flags, cases, or live deletions' },
  { label: 'Attribution Privacy', value: 'Displays Editor & peer "Reviewed by" Pen Names publicly' },
  { label: 'Publishing Control', value: 'Staged as unpublished draft until human review sign-off' },
];

const PLATFORM_SECTIONS_AND_FUNCTIONS = [
  {
    index: '00.',
    scope: 'Dossier Architecture',
    title: 'Position & Term Accountability Timeline',
    body: 'Organizes campaign promises, filed bills, enacted laws, public works, COA audits, and challenger registries chronologically beneath each public office held and term completed, complete with category filters and empty-term visibility toggles.',
  },
  {
    index: '01–04.',
    scope: 'Incumbent vs. Challenger',
    title: 'Standardized Dossier Sections & Source Vault',
    body: 'Separates Incumbents (Promises, Projects & Laws, Audits & Legal, Source Vault) from Challengers (Tier 1 Public Registries, Tier 2 Platform & Verified Affiliations, Legal Checks, Source Vault) so first-time contenders are evaluated fairly.',
  },
  {
    index: '02.',
    scope: 'Record Provenance',
    title: 'Dual-Date Tracking, Pen-Name & "Reviewed by" Attribution',
    body: 'Displays both the underlying record date ("Occurred") and the latest verification date ("Edited") alongside the authoring writer ("Editor") and verifying second writer ("Reviewed by") using their chosen Pen Names, while keeping verified legal identities accountable internally.',
  },
  {
    index: '03.',
    scope: 'Civic Literacy',
    title: 'Highlight-to-Explain & Plain-Language Incident Summaries',
    body: 'Allows voters to highlight any legal or budget term across the site for an instant neutral definition or Google search, or toggle "Explain in Simple Terms" on any dossier entry for a 1-sentence plain-English breakdown.',
  },
  {
    index: '04.',
    scope: 'Ballot Comparison',
    title: 'Side-by-Side Seat Comparison & Shareable Cards',
    body: 'Lets citizens compare 2 to 4 contenders vying for the same elective office side-by-side (/compare) and copy lightweight, low-bandwidth text summary cards formatted for Messenger, Viber, and community chats.',
  },
  {
    index: '05.',
    scope: 'Editorial Desk',
    title: 'Human Drafting, AI Discovery & Two-Writer Verification',
    body: 'Provides vetted staff (/admin/desk) with manual human draft authoring, Google Search record discovery, URL/Wayback draft extraction, collapsible paginated queues, inline Super Admin role updates, and enforced two-writer verification for sensitive COA/court entries and published deletions.',
  },
];

export function CharterPage() {
  const [donors, setDonors] = useState<DonorLedgerEntry[]>([]);
  const [contextTags, setContextTags] = useState<ContextTagDefinition[]>([]);
  const [rules, setRules] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDonorCategory, setSelectedDonorCategory] = useState<string>('All');
  const [tagSearch, setTagSearch] = useState('');

  const loadCharter = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCharterData();
      setDonors(res.donors);
      setContextTags(res.contextTags);
      setRules(res.extractionRules);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to load governance charter and donor ledger.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCharter();
  }, [loadCharter]);

  const donorCategories = useMemo(() => {
    const unique = Array.from(new Set(donors.map((d) => d.category)));
    return ['All', ...unique];
  }, [donors]);

  const filteredDonors = useMemo(() => {
    if (selectedDonorCategory === 'All') return donors;
    return donors.filter((d) => d.category === selectedDonorCategory);
  }, [donors, selectedDonorCategory]);

  const totalDisclosedPhp = useMemo(
    () => filteredDonors.reduce((acc, item) => acc + item.amount_php, 0),
    [filteredDonors]
  );

  const filteredTags = useMemo(() => {
    const q = tagSearch.trim().toLowerCase();
    if (!q) return contextTags;
    return contextTags.filter(
      (t) =>
        t.tag.toLowerCase().includes(q) ||
        t.definition.toLowerCase().includes(q) ||
        t.example_trigger.toLowerCase().includes(q)
    );
  }, [contextTags, tagSearch]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-10">
      {/* INSTITUTIONAL HEADER & UTILITY CHAPTER STRIP */}
      <header className="space-y-6 border-b border-[var(--border-hairline)] pb-8">
        <div className="space-y-3">
          <h1 className="max-w-3xl font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl text-balance">
            Editorial Independence &amp; Funding Charter
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            BantayRecord operates strictly as a non-partisan public record directory. This charter
            publishes our binding anti-capture rules, annual donor ledger above ₱10,000, AI
            extraction and attribution guardrails, standardized Context Tags, and platform record
            functions.
          </p>
        </div>

        {/* Chapter Quick-Navigation Strip */}
        <nav
          aria-label="Charter sections"
          className="flex flex-wrap items-center gap-2 pt-1 text-xs"
        >
          <button
            type="button"
            onClick={() => scrollToSection('charter-pillars')}
            className="inline-flex min-h-[38px] items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            01. Governance Pillars
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('charter-donors')}
            className="inline-flex min-h-[38px] items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            02. Donor Ledger
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('charter-ai-rules')}
            className="inline-flex min-h-[38px] items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            03. AI &amp; RA 10175 Rules
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('charter-context-tags')}
            className="inline-flex min-h-[38px] items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            04. Context Tags
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('charter-platform')}
            className="inline-flex min-h-[38px] items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            05. Sections &amp; Functions
          </button>
          <a
            href="mailto:records@domain.ph?subject=Official%20Response%20%2F%20Clearance%20Submission"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[var(--accent-blue)] px-3.5 py-2 font-semibold text-white hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>records@domain.ph</span>
          </a>
        </nav>

        {/* 4-Column Charter Attestation Strip */}
        <dl className="grid grid-cols-2 divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-4 sm:p-5">
            <dt className="text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
              Political Ads &amp; Paid Slots
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--status-verified)]">
              ₱0
            </dd>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Strictly prohibited by charter
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <dt className="text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
              Public Disclosure Floor
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
              &gt;₱10,000
            </dd>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Annual open donor ledger
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <dt className="text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
              Response Review Window
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--accent-blue)]">
              48 Hours
            </dd>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Verified clearances &amp; NSSDCs
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <dt className="text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
              Human Editor Sign-Off
            </dt>
            <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
              100%
            </dd>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Zero autonomous AI publishing
            </p>
          </div>
        </dl>
      </header>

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
                Unable to load live charter records
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadCharter}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-blue)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : null}

      {/* SECTION 01: BINDING GOVERNANCE PILLARS */}
      <section id="charter-pillars" className="space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            01. Binding Editorial Independence &amp; Anti-Capture Pillars
          </h2>
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Applies to all contributors, editors &amp; engineering maintainers
          </span>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] md:grid-cols-2 md:divide-y-0">
          {GOVERNANCE_PILLARS.map((pillar, idx) => (
            <article
              key={pillar.index}
              className={`p-5 sm:p-6 space-y-2 ${
                idx >= 2 ? 'md:border-t md:border-[var(--border-hairline)]' : ''
              } ${idx % 2 === 1 ? 'md:border-l md:border-[var(--border-hairline)]' : ''}`}
            >
              <p className="font-mono text-xs font-semibold text-[var(--accent-blue)]">
                {pillar.index} Charter Clause
              </p>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                {pillar.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{pillar.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 02: PUBLIC DONOR LEDGER (>₱10,000) */}
      <section id="charter-donors" className="space-y-4 scroll-mt-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              02. Annual Public Donor Ledger (&gt;₱10,000)
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
              Every grant, fellowship, or individual contribution exceeding ₱10,000 is disclosed
              publicly. Acceptance of funds never grants editorial review, vetting rights, or
              candidate dossier access.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {donorCategories.map((cat) => {
              const active = selectedDonorCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedDonorCategory(cat)}
                  className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-blue)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {loading ? (
            <div className="p-6 text-sm text-[var(--text-secondary)]">
              Loading public donor ledger...
            </div>
          ) : (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] text-xs text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Contributor / Institution</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Fiscal Year</th>
                  <th className="px-4 py-3 font-semibold text-right">Amount (PHP)</th>
                  <th className="px-4 py-3 font-semibold">Designated Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filteredDonors.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-xs text-[var(--text-secondary)]"
                    >
                      No disclosed contributions match the selected category.{' '}
                      <button
                        type="button"
                        onClick={() => setSelectedDonorCategory('All')}
                        className="font-semibold text-[var(--accent-blue)] hover:underline cursor-pointer"
                      >
                        Show all contributors
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredDonors.map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-3.5 font-medium text-[var(--text-primary)]">
                        {d.donor_name}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[var(--text-secondary)]">
                        {d.category}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                        {d.fiscal_year}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                        ₱{d.amount_php.toLocaleString('en-PH')}
                      </td>
                      <td className="px-4 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {d.purpose}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="border-t border-[var(--border-hairline)] bg-[var(--bg-primary)] text-xs">
                <tr>
                  <td colSpan={3} className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                    Disclosed Total ({filteredDonors.length}{' '}
                    {filteredDonors.length === 1 ? 'entry' : 'entries'}) · Political Party /
                    Candidate Contributions: ₱0
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-[var(--accent-blue)]">
                    ₱{totalDisclosedPhp.toLocaleString('en-PH')}
                  </td>
                  <td className="px-4 py-3 text-[var(--status-verified)] font-medium">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Zero editorial veto verified
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </section>

      {/* SECTION 03: AI EXTRACTION & RA 10175 SAFE-HARBOR RULES */}
      <section id="charter-ai-rules" className="space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            03. AI Extraction Guardrails &amp; RA 10175 Attribution Rules
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-verified)]">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Human-in-the-loop publish lock active
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3 text-xs font-semibold text-[var(--text-primary)]">
              Mandatory Extraction &amp; Attribution Protocol
            </div>
            {loading ? (
              <div className="p-5 text-sm text-[var(--text-secondary)]">
                Loading governance rules...
              </div>
            ) : (
              <ol className="divide-y divide-[var(--border-hairline)]">
                {rules.map((rule, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 px-4 py-3.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                  >
                    <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--accent-blue)]">
                      0{idx + 1}.
                    </span>
                    <span className="text-[var(--text-primary)]">{rule}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <aside className="lg:col-span-5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3 text-xs font-semibold text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
              <span>Editorial Safeguard Standards</span>
            </div>
            <dl className="divide-y divide-[var(--border-hairline)] text-xs">
              {AI_ENGINE_SPECS.map((spec) => (
                <div key={spec.label} className="px-4 py-3 space-y-0.5">
                  <dt className="font-medium text-[var(--text-secondary)]">{spec.label}</dt>
                  <dd className="font-mono font-semibold text-[var(--text-primary)]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      {/* SECTION 04: STANDARDIZED CONTEXT TAG DEFINITIONS */}
      <section id="charter-context-tags" className="space-y-4 scroll-mt-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              04. Standardized Context Tag Definitions ({contextTags.length})
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
              To prevent unfair judgment of stalled projects or pending audits, human editors attach
              only these pre-approved Context Tags backed by documentary proof.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <label htmlFor="context-tag-filter" className="sr-only">
              Filter Context Tags
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
            <input
              id="context-tag-filter"
              type="text"
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
              placeholder="Filter tags or documentary triggers..."
              className="w-full min-h-[40px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2 pl-8 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-blue)]"
            />
            {tagSearch && (
              <button
                type="button"
                aria-label="Clear context tag filter"
                onClick={() => setTagSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {loading ? (
            <div className="p-6 text-sm text-[var(--text-secondary)]">
              Loading standardized Context Tag definitions...
            </div>
          ) : filteredTags.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--text-secondary)]">
              No Context Tags matched &ldquo;{tagSearch}&rdquo;.{' '}
              <button
                type="button"
                onClick={() => setTagSearch('')}
                className="font-semibold text-[var(--accent-blue)] hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </div>
          ) : (
            <dl className="divide-y divide-[var(--border-hairline)]">
              {filteredTags.map((tag, index) => (
                <div
                  key={tag.tag}
                  className="grid grid-cols-1 gap-3 px-4 py-4 md:grid-cols-12 md:gap-6"
                >
                  <dt className="md:col-span-4 space-y-1">
                    <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                      Tag {String(index + 1).padStart(2, '0')}
                    </span>
                    <p className="font-display text-base font-bold text-[var(--accent-blue)]">
                      {tag.tag}
                    </p>
                  </dt>
                  <dd className="md:col-span-8 space-y-1.5">
                    <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                      {tag.definition}
                    </p>
                    <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        Qualifying Documentary Trigger:{' '}
                      </span>
                      {tag.example_trigger}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* SECTION 05: PLATFORM ARCHITECTURE, DOSSIER SECTIONS & CIVIC FUNCTIONS */}
      <section id="charter-platform" className="space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              05. Platform Architecture, Dossier Sections &amp; Civic Functions
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
              Public record layout, provenance disclosures, and plain-language civic tools active
              across BantayRecord dossiers and editorial workflows.
            </p>
          </div>
          <Link
            to="/guide"
            className="text-xs font-semibold text-[var(--accent-blue)] hover:underline whitespace-nowrap shrink-0"
          >
            Read Full User Guide &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] md:grid-cols-2 md:divide-y-0">
          {PLATFORM_SECTIONS_AND_FUNCTIONS.map((feature, idx) => (
            <article
              key={feature.title}
              className={`p-5 sm:p-6 space-y-2 ${
                idx >= 2 ? 'md:border-t md:border-[var(--border-hairline)]' : ''
              } ${idx % 2 === 1 ? 'md:border-l md:border-[var(--border-hairline)]' : ''}`}
            >
              <p className="font-mono text-xs font-semibold text-[var(--accent-blue)]">
                {feature.index} · {feature.scope}
              </p>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* OFFICIAL RESPONSE CHANNEL & NAVIGATION FOOTER BLOCK */}
      <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-blue)]">
              <Scale className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Right of Reply &amp; Record Verification</span>
            </p>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Need to submit an official clearance, NSSDC, or court dismissal?
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Public officials, challengers, and legal counsel may email verifiable documents
              directly to{' '}
              <a
                href="mailto:records@domain.ph?subject=Official%20Response%20%2F%20Clearance%20Submission"
                className="font-mono font-semibold text-[var(--accent-blue)] underline underline-offset-2"
              >
                records@domain.ph
              </a>{' '}
              for editorial verification within 48 hours.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)] whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Barangay Ballot Lookup</span>
            </Link>
            <Link
              to="/compare"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[var(--accent-blue)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <span>Compare Candidates</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
