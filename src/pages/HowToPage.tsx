import {
  AlertCircle,
  Archive,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FileCheck2,
  FilePlus2,
  FileText,
  HelpCircle,
  Info,
  Layers,
  Link as LinkIcon,
  Mail,
  MapPin,
  Pin,
  RotateCcw,
  Scale,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from '../lib/router';

interface GuideSection {
  id: string;
  number: string;
  title: string;
  summary: string;
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'quick-start',
    number: '01',
    title: 'Quick Start: What is BantayRecord?',
    summary: 'Our 30-second guide to non-partisan Philippine voter intelligence.',
  },
  {
    id: 'site-navigation',
    number: '02',
    title: 'Site Navigation: Finding Your Way Around',
    summary: 'A tour of every page on the platform and what each one does.',
  },
  {
    id: 'ballot-finder',
    number: '03',
    title: 'The Ballot Finder: Exploring Your Ballot',
    summary: 'How to look up your barangay, filter races, and check candidates.',
  },
  {
    id: 'dossier-headers',
    number: '04',
    title: 'Reading the Candidate Dossier: Headers & Labels',
    summary: 'What Ballot #, Office, Jurisdiction, and Party tags mean.',
  },
  {
    id: 'nutrition-label',
    number: '05',
    title: 'The "Nutrition Label" Summary Strip',
    summary: 'How promises, project deliveries, and audit findings are scored.',
  },
  {
    id: 'dossier-tabs',
    number: '06',
    title: 'The 4 Record Tabs: Incumbents vs. Challengers',
    summary: 'Understanding promises, public works, COA audits, and challenger tiers.',
  },
  {
    id: 'highlight-to-explain',
    number: '07',
    title: 'Feature: Highlight-to-Explain & Google Search',
    summary: 'Select any legal term or acronym anywhere to get an instant AI definition or Google search.',
  },
  {
    id: 'incident-simplifier',
    number: '08',
    title: 'Feature: Plain-Language Incident Summaries',
    summary: 'How to click "Explain in Simple Terms" to translate complex COA reports into everyday language.',
  },
  {
    id: 'status-badges',
    number: '09',
    title: 'Status Badges: What the Colors Mean',
    summary: 'Green, Blue, Gold, and Red labels explained in plain language.',
  },
  {
    id: 'sources-and-wayback',
    number: '10',
    title: 'Primary Sources & The Wayback Machine',
    summary: 'Why every record has two links and how we prevent deleted proof.',
  },
  {
    id: 'community-corrections',
    number: '11',
    title: 'Submitting a Community Correction',
    summary: 'The "No-Link-No-Claim" rule and how to submit public records.',
  },
  {
    id: 'compare-tool',
    number: '12',
    title: 'Side-by-Side Candidate Comparison',
    summary: 'How to compare contenders for the same elective office.',
  },
  {
    id: 'peer-verification',
    number: '13',
    title: 'Two-Writer Peer Verification & Attribution',
    summary: 'How sensitive COA flags, legal cases, human drafts, and deletions require a second writer.',
  },
  {
    id: 'faq',
    number: '14',
    title: 'Frequently Asked Questions (FAQ)',
    summary: 'Answers to common questions about funding, neutral bias, and accuracy.',
  },
];

export function HowToPage() {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const filteredSections = GUIDE_SECTIONS.filter((sec) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      sec.title.toLowerCase().includes(q) ||
      sec.summary.toLowerCase().includes(q) ||
      sec.number.includes(q)
    );
  });

  return (
    <div className="space-y-12">
      {/* Page Header */}
      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--accent-blue)]">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>User Guide &amp; Civic Handbook</span>
        </div>

        <div className="max-w-3xl space-y-2">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            BantayRecord User Guide
          </h1>
          <p className="text-base leading-relaxed text-[var(--text-secondary)]">
            A clear manual for Filipino voters. Learn how to locate your local ballot,
            understand profile headers, decode legal terminology with <strong>Highlight-to-Explain</strong>,
            and inspect candidate records.
          </p>
        </div>

        {/* Quick Search & Fast Jump Bar */}
        <div className="pt-2">
          <div className="relative max-w-md">
            <Search
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user guide (e.g. Highlight, Ballot #, COA Flags, Wayback, Incumbent)..."
              aria-label="Search user guide topics"
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] py-2.5 pl-10 pr-4 text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)] transition-colors focus:border-[var(--accent-blue)] focus-visible:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Table of Contents Quick Grid */}
      <nav aria-label="Table of contents" className="space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
            User Guide Sections
          </h2>
          <span className="text-xs text-[var(--text-secondary)]">
            {filteredSections.length} topics available
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="group flex flex-col justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-left transition-colors hover:border-[var(--accent-blue)]"
            >
              <div className="space-y-1">
                <span className="font-mono text-xs font-bold text-[var(--accent-blue)]">
                  {sec.number}.
                </span>
                <p className="font-display text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">
                  {sec.title.replace(/^\d+\.\s*/, '')}
                </p>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                  {sec.summary}
                </p>
              </div>
              <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-blue)]">
                <span>Read Section</span>
                <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      </nav>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 1: QUICK START */}
      {/* ------------------------------------------------------------- */}
      <section id="quick-start" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">01.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Quick Start: What is BantayRecord?
          </h2>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          <p>
            <strong className="text-[var(--text-primary)]">BantayRecord</strong> is an independent, non-partisan
            Philippine public record transparency platform. It gives everyday Filipino citizens an honest,
            clear look at what politicians actually did with public funds and legal powers during their time
            in office.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--text-primary)]">
                <ShieldCheck className="h-4 w-4 text-[var(--status-verified)] shrink-0" aria-hidden="true" />
                <span>Zero Political Ads</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                No sponsored posts, no boosted politician banners, and zero payments accepted from political
                parties or candidates.
              </p>
            </div>

            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--text-primary)]">
                <FileCheck2 className="h-4 w-4 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
                <span>"No Link, No Claim"</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                We do not post social media rumors. Every bullet point is backed by an official government
                document or audit report.
              </p>
            </div>

            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--text-primary)]">
                <Archive className="h-4 w-4 text-[var(--accent-gold)] shrink-0" aria-hidden="true" />
                <span>Permanent Proof</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Every citation is backed by an Internet Archive Wayback snapshot, so government records cannot be erased
                or hidden before election day.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 2: SITE NAVIGATION */}
      {/* ------------------------------------------------------------- */}
      <section id="site-navigation" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">02.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Site Navigation: Finding Your Way Around
          </h2>
        </div>

        <p className="text-sm text-[var(--text-secondary)]">
          The top navigation bar appears on every page and contains 4 primary destinations:
        </p>

        <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Link to="/" className="font-display text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-blue)]">
                  1. Ballot Finder (Home)
                </Link>
                <span className="font-mono text-[11px] text-[var(--accent-blue)]">/</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                The main hub of the platform. Type in your Barangay, City, or a Candidate&rsquo;s name to see
                your ballot sheet or jump straight to a candidate dossier across President, Senator, Provincial
                Governor, District Representative, and Mayor races.
              </p>
            </div>
            <Link to="/" className="inline-flex min-h-[36px] items-center gap-1 self-start rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-blue)] hover:border-[var(--accent-blue)]">
              <span>Open Finder</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Link to="/compare" className="font-display text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-blue)]">
                  2. Side-by-Side Compare
                </Link>
                <span className="font-mono text-[11px] text-[var(--accent-blue)]">/compare</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                Compare 2 to 4 candidates competing for the same elective office side-by-side. Inspect promise
                completion rates, project budgets, and COA audit notices in a single view with expandable breakdowns.
              </p>
            </div>
            <Link to="/compare" className="inline-flex min-h-[36px] items-center gap-1 self-start rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-blue)] hover:border-[var(--accent-blue)]">
              <span>Open Compare</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Link to="/charter" className="font-display text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-blue)]">
                  3. Editorial &amp; Funding Charter
                </Link>
                <span className="font-mono text-[11px] text-[var(--accent-blue)]">/charter</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                Complete transparency on who built and funds BantayRecord. View our public Donor Ledger (every
                contribution capped under ₱100k, 0 political party donations), non-partisan governance rules, and
                the Context Tag dictionary.
              </p>
            </div>
            <Link to="/charter" className="inline-flex min-h-[36px] items-center gap-1 self-start rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-blue)] hover:border-[var(--accent-blue)]">
              <span>Open Charter</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Link to="/guide" className="font-display text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-blue)]">
                  4. User Guide
                </Link>
                <span className="font-mono text-[11px] text-[var(--accent-blue)]">/guide</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                This handbook. Learn how to navigate, what every ballot header means, how to use the Highlight-to-Explain
                tool, and how to read AI-simplified incident summaries.
              </p>
            </div>
            <Link to="/guide" className="inline-flex min-h-[36px] items-center gap-1 self-start rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-blue)] hover:border-[var(--accent-blue)]">
              <span>Active Page</span>
              <CheckCircle2 className="h-3 w-3 text-[var(--status-verified)]" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Link to="/admin/desk" className="font-display text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-blue)]">
                  Staff Access: Editorial Desk
                </Link>
                <span className="font-mono text-[11px] text-[var(--accent-blue)]">/admin/desk</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                A restricted verification workspace for accredited non-partisan researchers, accessible discreetly
                via the lock icon beside the theme toggle or in the footer. Public signup is disabled; writers
                can author manual human drafts or run AI-assisted extraction, and all sensitive records or
                published record deletions require review from a second writer before going live.
              </p>
            </div>
            <Link to="/admin/desk" className="inline-flex min-h-[36px] items-center gap-1 self-start rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-blue)] hover:border-[var(--accent-blue)]">
              <span>Staff Login</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 3: THE BALLOT FINDER */}
      {/* ------------------------------------------------------------- */}
      <section id="ballot-finder" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">03.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            The Ballot Finder: Exploring Your Ballot
          </h2>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-6">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            When you go to vote, you do not receive a generic list of national politicians. Your actual physical
            ballot is customized according to your exact registered <strong className="text-[var(--text-primary)]">Barangay, City/Municipality, and Congressional District</strong>.
          </p>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="space-y-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text-primary)]">
                <MapPin className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                <span>1. Barangay, City, or Candidate Search</span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Type your barangay, city, or a candidate&rsquo;s name into the search box. Pick a locality to load
                its full ballot, or pick a candidate to open their verified dossier directly.
              </p>
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs sm:text-sm text-[var(--text-secondary)] font-mono">
                Lahug &rarr; Shows Cebu City North District Rep (del Mar)
                <br />
                Hontiveros / Garcia &rarr; Jumps to matching candidate dossiers
              </div>
            </div>

            <div className="space-y-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text-primary)]">
                <Layers className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                <span>2. Incumbent vs. Challenger &amp; Election Dates</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Each race shows its election date and status (such as <strong className="text-[var(--text-primary)]">May 12, 2025 (Completed)</strong> or <strong className="text-[var(--text-primary)]">Next Election: May 8, 2028</strong>) so you know whether voting has finished:
              </p>
              <ul className="text-xs text-[var(--text-secondary)] space-y-1.5 list-disc pl-4">
                <li><strong className="text-[var(--text-primary)]">Incumbent:</strong> Already held that public office going into the race, so their record includes past promises, budgets, and COA audits.</li>
                <li><strong className="text-[var(--text-primary)]">Challenger:</strong> Ran to win the seat for the first time (including May 2025 winners now serving their 2025–2028 term).</li>
              </ul>
            </div>
          </div>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text-primary)]">
              <Pin className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
              <span>What is an "Active Campaign Pin"?</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              When the official COMELEC campaign window begins, candidates are sorted strictly by their
              official printed ballot numbers. If a candidate card has a gold pin and warm background, it
              indicates an active official campaign record confirmed by COMELEC filings.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 4: READING THE DOSSIER HEADERS */}
      {/* ------------------------------------------------------------- */}
      <section id="dossier-headers" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">04.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Reading the Candidate Dossier: Headers &amp; Labels
          </h2>
        </div>

        <p className="text-sm text-[var(--text-secondary)]">
          When you click on any candidate's name, you enter their <strong className="text-[var(--text-primary)]">Candidate Dossier</strong>.
          Here is what every header and label at the top of their profile card means:
        </p>

        {/* Visual Mockup of a Candidate Header */}
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
            Visual Guide: Anatomy of a Candidate Profile
          </div>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-mono font-bold text-[var(--text-primary)] bg-[var(--bg-surface)] px-2 py-0.5 rounded border border-[var(--border-hairline)]">
                ① Ballot #1
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[var(--text-primary)]">② Governor</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--text-secondary)]">③ Province of Cebu</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--text-secondary)]">④ One Cebu Party</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[var(--accent-gold)] font-semibold">
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                ⑤ Pinned
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                ⑥ Gwendolyn F. Garcia
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Public Office Record Dossier · <strong className="font-medium text-[var(--text-primary)]">⑦ May 12, 2025 Election (Completed)</strong>
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded border border-[var(--status-verified)] bg-[var(--bg-surface)] px-3 py-1 text-xs sm:text-sm font-semibold text-[var(--status-verified)]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>⑧ Verified December 2025</span>
            </div>
          </div>

          {/* Explanation Key */}
          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2 text-sm">
            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">① Ballot Number (e.g., Ballot #1)</p>
              <p className="text-[var(--text-secondary)]">
                The exact number COMELEC assigns to this candidate on the official paper ballot.
              </p>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">② Office Sought (Role)</p>
              <p className="text-[var(--text-secondary)]">
                The elective office they are running for (Governor, Mayor, District Representative, Senator, or President).
              </p>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">③ Jurisdiction / Where They Are From</p>
              <p className="text-[var(--text-secondary)]">
                The geographic area of voters for this seat (e.g. <em>Province of Cebu</em>, <em>Cebu 1st District</em>, or <em>National</em>).
              </p>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">④ Party or Coalition</p>
              <p className="text-[var(--text-secondary)]">
                The registered political party or coalition sponsoring the candidate.
              </p>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">⑤ Pinned (Active Campaign Mode)</p>
              <p className="text-[var(--text-secondary)]">
                Highlights candidates with an active election campaign filing when Active Mode is toggled on.
              </p>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">⑥ Full Legal Name</p>
              <p className="text-[var(--text-secondary)]">
                The official legal name of the candidate as recorded in public filings.
              </p>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">⑦ Election Date &amp; Status</p>
              <p className="text-[var(--text-secondary)]">
                Shows the exact election date and whether the race is already completed (such as May 12, 2025) or upcoming (May 8, 2028).
              </p>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">⑧ Last Verified Date</p>
              <p className="text-[var(--text-secondary)]">
                The date our research desk last checked primary sources, court filings, and COA audits for this candidate.
              </p>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">Recent Government Positions Held</p>
              <p className="text-[var(--text-secondary)]">
                Lists each candidate&rsquo;s recent elected or appointed public offices and years served, right above the summary strip and Position &amp; Term Timeline.
              </p>
            </div>

            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1">
              <p className="font-bold text-[var(--text-primary)]">Occurred vs. Edited Dates &amp; Writer Attribution</p>
              <p className="text-[var(--text-secondary)]">
                Each entry separates when the event happened (<strong>Occurred</strong>) from when it was last verified (<strong>Edited</strong>), and displays the author&rsquo;s Pen Name (<strong>Editor</strong>) plus <strong>Reviewed by</strong> whenever a second writer verified it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 5: THE NUTRITION LABEL STRIP */}
      {/* ------------------------------------------------------------- */}
      <section id="nutrition-label" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">05.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            The "Nutrition Label" Summary Strip
          </h2>
        </div>

        <p className="text-sm text-[var(--text-secondary)]">
          Just like food packages have a standardized nutrition facts label, every candidate profile on BantayRecord
          features a 4-column summary strip so you can evaluate performance at a glance:
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
            <span className="font-mono text-xs font-bold text-[var(--accent-blue)]">01.</span>
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">Promises Completed</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Compares past campaign promises made during election campaigns against enacted laws, completed ordinances,
              or verified social programs.
            </p>
            <div className="text-[11px] font-semibold text-[var(--status-verified)]">
              Higher ratio = stronger follow-through
            </div>
          </div>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
            <span className="font-mono text-xs font-bold text-[var(--accent-blue)]">02.</span>
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">Active &amp; Done Projects</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Tracks actual public works (roads, bridges, hospitals, school buildings, disaster floodways) with exact
              peso budgets and completion status.
            </p>
            <div className="text-[11px] font-semibold text-[var(--accent-blue)]">
              Includes budget in PHP &amp; timelines
            </div>
          </div>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
            <span className="font-mono text-xs font-bold text-[var(--accent-blue)]">03.</span>
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">COA Audit Flags</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Audits from the Commission on Audit (COA) noting irregular spending, unliquidated cash advances, or
              procurement delays.
            </p>
            <div className="text-[11px] font-semibold text-[var(--accent-red)]">
              0 Flags = Clean COA audit
            </div>
          </div>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
            <span className="font-mono text-xs font-bold text-[var(--accent-blue)]">04.</span>
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">Context &amp; Responses</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Shows whether project delays were caused by outside forces (like typhoon damage or court injunctions) and
              if the candidate filed an official clearance.
            </p>
            <div className="text-[11px] font-semibold text-[var(--text-primary)]">
              Neutral, objective context notes
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 6: THE 4 DOSSIER TABS */}
      {/* ------------------------------------------------------------- */}
      <section id="dossier-tabs" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">06.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            The 4 Record Tabs: Incumbents vs. Challengers
          </h2>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Because sitting government officials have different records than first-time candidates who have never held office,
            we use two distinct, fair formats:
          </p>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Incumbent Structure */}
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  For Incumbents (Currently in Office)
                </h3>
                <span className="font-mono text-xs text-[var(--accent-blue)]">4 Dedicated Tabs</span>
              </div>
              <ul className="space-y-3 text-xs text-[var(--text-secondary)]">
                <li className="space-y-1">
                  <strong className="text-[var(--text-primary)]">Tab 1: Campaign Promises</strong>
                  <p>Evaluates promises made in previous campaigns, tracking whether they became enacted laws or stalled.</p>
                </li>
                <li className="space-y-1">
                  <strong className="text-[var(--text-primary)]">Tab 2: Legislative &amp; Executive Projects</strong>
                  <p>Public infrastructure and programs. Shows allocated peso budgets, timelines, and contractor notices.</p>
                </li>
                <li className="space-y-1">
                  <strong className="text-[var(--text-primary)]">Tab 3: COA Audit Findings &amp; Controversies</strong>
                  <p>Official notices from the Commission on Audit (COA), Ombudsman cases, or Sandiganbayan inquiries.</p>
                </li>
                <li className="space-y-1">
                  <strong className="text-[var(--text-primary)]">Tab 4: Official Responses Channel</strong>
                  <p>Formal responses or legal dismissal resolutions submitted by the candidate, verified within 48 hours.</p>
                </li>
              </ul>
            </div>

            {/* Challenger Structure */}
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  For Challengers (First-Time Candidates)
                </h3>
                <span className="font-mono text-xs text-[var(--status-verified)]">2-Tier Verification</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Challengers do not have COA reports because they have never managed government budgets. Instead, we audit them fairly:
              </p>
              <ul className="space-y-3 text-xs text-[var(--text-secondary)]">
                <li className="space-y-1">
                  <strong className="text-[var(--text-primary)]">Tier 1: Verified Public Registry Track Record</strong>
                  <p>Professional licenses (PRC), Bar admissions, university degrees, and SEC corporate filings.</p>
                </li>
                <li className="space-y-1">
                  <strong className="text-[var(--text-primary)]">Tier 2: Platform Proposals &amp; Civil Society Affiliations</strong>
                  <p>Detailed policy whitepapers, civic leadership roles, and verified NGO or business affiliations.</p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 7: HIGHLIGHT-TO-EXPLAIN FEATURE SPOTLIGHT */}
      {/* ------------------------------------------------------------- */}
      <section id="highlight-to-explain" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">07.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Feature Spotlight: Highlight-to-Explain &amp; Google Search
          </h2>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Instant Legal &amp; Civic Definition Tool</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Philippine government records often use dense acronyms and legal terms—like <strong className="text-[var(--text-primary)]">Notice of Disallowance</strong>,
              <strong className="text-[var(--text-primary)]"> AOM</strong>, <strong className="text-[var(--text-primary)]">NSSDC</strong>, <strong className="text-[var(--text-primary)]">TRO</strong>,
              <strong className="text-[var(--text-primary)]"> Unliquidated Cash Advance</strong>, or <strong className="text-[var(--text-primary)]">Malversation</strong>.
              With BantayRecord's <strong>Highlight-to-Explain</strong> tool, you never have to be confused by government jargon again.
            </p>
          </div>

          {/* Interactive Visual Demo Card */}
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-blue)]">
              How It Works in 3 Simple Steps:
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                <span className="font-bold text-[var(--text-primary)]">Step 1: Select Any Text</span>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  Use your mouse or finger to highlight any word, phrase, or legal term on any page of BantayRecord.
                </p>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                <span className="font-bold text-[var(--text-primary)]">Step 2: Floating Menu Appears</span>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  A sleek toolbar immediately pops up directly above your highlighted text with 3 one-click actions.
                </p>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                <span className="font-bold text-[var(--text-primary)]">Step 3: Instant Plain Definition</span>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  Click <strong>"Explain Term"</strong> to read an immediate 1-2 sentence plain-language definition, or <strong>"Search Google"</strong> to read court jurisprudence.
                </p>
              </div>
            </div>

            {/* Visual Preview of Floating Toolbar */}
            <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
              <div className="text-[11px] font-semibold text-[var(--text-secondary)]">Toolbar Preview:</div>
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-1 text-xs shadow-sm">
                <span className="inline-flex items-center gap-1 rounded px-2.5 py-1 font-semibold text-[var(--accent-blue)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                  <span>Explain Term</span>
                </span>
                <span className="h-3.5 w-px bg-[var(--border-hairline)]" aria-hidden="true" />
                <span className="inline-flex items-center gap-1 rounded px-2 py-1 text-[var(--text-secondary)]">
                  <Search className="h-3 w-3" aria-hidden="true" />
                  <span>Search Google</span>
                </span>
                <span className="h-3.5 w-px bg-[var(--border-hairline)]" aria-hidden="true" />
                <span className="inline-flex items-center gap-1 rounded px-2 py-1 text-[var(--text-secondary)]">
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 8: INCIDENT SIMPLIFIER FEATURE SPOTLIGHT */}
      {/* ------------------------------------------------------------- */}
      <section id="incident-simplifier" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">08.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Feature Spotlight: Plain-Language Incident Summaries
          </h2>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-blue)]">
              <Sparkles className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
              <span>AI-Assisted Jargon-Free Incident Summaries</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Government audit reports cite legal provisions like <em>"Notice of Disallowance under Section 43 of PD 1445"</em> or
              <em>"violation of pre-procurement requirements under RA 9184"</em>. For an everyday voter, this can be hard to decipher.
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              On every candidate dossier record, you will find an <strong>"Explain in Simple Terms"</strong> button.
              Clicking it opens a 1-sentence, plain-English breakdown of what actually happened, who flagged it, and what the current status is.
            </p>
          </div>

          {/* Side by side comparison of technical vs simplified text */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-1.5">
              <span className="font-bold text-[var(--text-secondary)] uppercase tracking-wider text-[11px]">
                Original Audit Text (Dense Legal Wording):
              </span>
              <p className="text-[var(--text-secondary)] italic leading-relaxed">
                "According to COA Decision No. 2026-089, a Notice of Disallowance was affirmed covering ₱14.8M in disbursement vouchers due to absence of proof of public bidding under Section 10 of RA 9184."
              </p>
            </div>

            <div className="rounded-md border border-[var(--accent-blue)]/30 bg-[var(--bg-primary)] p-4 space-y-1.5">
              <span className="font-bold text-[var(--accent-blue)] uppercase tracking-wider text-[11px] flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[var(--accent-gold)]" aria-hidden="true" />
                <span>Simplified Plain Language (1-Sentence Breakdown):</span>
              </span>
              <p className="text-[var(--text-primary)] font-medium leading-relaxed">
                "COA ordered the office to refund ₱14.8M in equipment spending because the purchase was made without the required competitive public bidding."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 9: STATUS BADGES & COLORS */}
      {/* ------------------------------------------------------------- */}
      <section id="status-badges" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">09.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Status Badges: What the Colors Mean
          </h2>
        </div>

        <p className="text-sm text-[var(--text-secondary)]">
          Every project, bill, and promise is assigned an objective, standardized status badge:
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Green Badges */}
          <div className="rounded-md border border-[var(--status-verified)]/30 bg-[var(--bg-surface)] p-4 space-y-2">
            <span className="inline-flex items-center gap-1 rounded border border-[var(--status-verified)] px-2 py-0.5 text-xs font-semibold text-[var(--status-verified)]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Completed / Cleared
            </span>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Meaning:</strong> The promise was fully achieved, the project
              was constructed and turned over, or an audit issue was officially cleared by COA.
            </p>
          </div>

          {/* Blue Badges */}
          <div className="rounded-md border border-[var(--accent-blue)]/30 bg-[var(--bg-surface)] p-4 space-y-2">
            <span className="inline-flex items-center gap-1 rounded border border-[var(--accent-blue)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-blue)]">
              <Clock className="h-3 w-3" aria-hidden="true" />
              In Progress
            </span>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Meaning:</strong> Work is actively ongoing according to recent
              DPWH, agency, or legislative committee progress reports.
            </p>
          </div>

          {/* Gold Badges */}
          <div className="rounded-md border border-[var(--accent-gold)]/40 bg-[var(--bg-surface)] p-4 space-y-2">
            <span className="inline-flex items-center gap-1 rounded border border-[var(--accent-gold)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
              <AlertCircle className="h-3 w-3 text-[var(--accent-gold)]" aria-hidden="true" />
              Stalled
            </span>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Meaning:</strong> Progress has halted due to external factors
              (e.g., budget realignment, permit delays, or pending agency approval).
            </p>
          </div>

          {/* Red Badges */}
          <div className="rounded-md border border-[var(--accent-red)]/30 bg-[var(--bg-surface)] p-4 space-y-2">
            <span className="inline-flex items-center gap-1 rounded border border-[var(--accent-red)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-red)]">
              <AlertCircle className="h-3 w-3" aria-hidden="true" />
              COA Flagged / Unfulfilled
            </span>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--text-primary)]">Meaning:</strong> The Commission on Audit cited irregular spending,
              or a promised policy deadline expired with zero action.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 10: PRIMARY SOURCES & WAYBACK MACHINE */}
      {/* ------------------------------------------------------------- */}
      <section id="sources-and-wayback" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">10.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Primary Sources &amp; The Wayback Machine: Why Two Links?
          </h2>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          <p>
            Underneath every single record on BantayRecord, you will notice two distinct links:
          </p>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 flex flex-wrap items-center gap-6 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 text-[var(--accent-blue)]">
              <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Primary Source</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 text-[var(--status-verified)]">
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Wayback Snapshot</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
            <div className="space-y-2">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Link 1: "Primary Source" (The Live Government Link)
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                This takes you directly to the original live government website (e.g. <code>coa.gov.ph</code>,
                <code>senate.gov.ph</code>, or municipal portals) so you can review the official publication yourself.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Link 2: "Wayback Snapshot" (Permanent Archival Proof)
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Government pages frequently go offline, return 404 errors, or get edited after elections.
                The <strong className="text-[var(--text-primary)]">Wayback Machine</strong> permanently preserves a digital
                snapshot of the exact webpage on the day it was cited, guaranteeing the evidence cannot be erased.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 11: HOW TO SUBMIT CORRECTIONS */}
      {/* ------------------------------------------------------------- */}
      <section id="community-corrections" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">11.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Submitting a Community Correction: The "No-Link-No-Claim" Rule
          </h2>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          <p>
            Citizens can submit corrections or missing records by clicking <strong className="text-[var(--text-primary)]">"Submit Missing Record or Correction"</strong> on any candidate profile.
          </p>

          <div className="rounded-md border border-[var(--accent-blue)]/30 bg-[var(--bg-primary)] p-4 space-y-2">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text-primary)]">
              <Info className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
              <span>The Mandatory URL Gate: Why You Must Provide a Public Link</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              To prevent political smear campaigns, gossip, and trolls, our submission form <strong className="text-[var(--text-primary)]">strictly rejects</strong> any
              submission without a valid public <code>https://</code> primary link. Community submissions involving COA audit findings or legal controversies are staged as drafts so at least two writers verify them before publication.
            </p>
          </div>

          <div className="space-y-2 pt-1">
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">What Counts as a Valid Primary Link?</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-3">
                <span className="font-bold text-[var(--status-verified)]">&check; Permitted Sources:</span>
                <ul className="mt-1 space-y-1 text-[var(--text-secondary)] list-disc pl-4">
                  <li>COA Annual Audit Reports (AAR)</li>
                  <li>Senate or House Legislative Trackers</li>
                  <li>Official Gazette / Enacted Republic Acts</li>
                  <li>LGU Transparency Portals (Full Disclosure Policy)</li>
                  <li>Established mainstream journalistic archives</li>
                </ul>
              </div>

              <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-3">
                <span className="font-bold text-[var(--accent-red)]">&times; Rejected Submissions:</span>
                <ul className="mt-1 space-y-1 text-[var(--text-secondary)] list-disc pl-4">
                  <li>TikTok videos, Facebook reels, or viral tweets</li>
                  <li>Anonymous blog posts or partisan memes</li>
                  <li>Claims with zero URL attached</li>
                  <li>Emotional accusations without official documents</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 12: SIDE-BY-SIDE COMPARISON */}
      {/* ------------------------------------------------------------- */}
      <section id="compare-tool" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">12.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Side-by-Side Candidate Comparison
          </h2>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          <p>
            The <strong className="text-[var(--text-primary)]">Compare Tool (`/compare`)</strong> lets you evaluate contenders
            competing for the same seat:
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-1">
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
              <h3 className="font-display text-xs font-bold text-[var(--text-primary)]">1. One-Click Race Presets</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Instantly load key races like <em>Cebu Governor (Garcia vs. Baricuatro)</em>,
                <em>Cebu City Mayor (Garcia vs. Archival)</em>, or <em>District Representatives</em>.
              </p>
            </div>

            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
              <h3 className="font-display text-xs font-bold text-[var(--text-primary)]">2. Expandable Dropdown Rows</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Click any metric row (Promises, Projects, COA Audits, or Sources) to open an inline breakdown
                showing itemized titles and links.
              </p>
            </div>

            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
              <h3 className="font-display text-xs font-bold text-[var(--text-primary)]">3. Shareable Links</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Click <em>"Copy Comparison Link"</em> to share a persistent comparison URL with friends, family,
                or voter discussion groups on Viber or Messenger.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 13: TWO-WRITER PEER VERIFICATION & ATTRIBUTION */}
      {/* ------------------------------------------------------------- */}
      <section id="peer-verification" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">13.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Two-Writer Peer Verification &amp; Attribution
          </h2>
        </div>

        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          <p>
            To protect both voters and public figures against errors, premature allegations, or unilateral
            edits, BantayRecord enforces a strict <strong className="text-[var(--text-primary)]">Two-Writer Verification Rule</strong> on
            sensitive and defamation-risk actions.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-1">
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--text-primary)]">
                <Users className="h-4 w-4 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
                <span>1. No Self-Verification on Sensitive Records</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Active <strong>COA Audit Flags</strong>, <strong>Ombudsman or court investigations</strong>,
                and audit controversies cannot be published or modified directly by the same writer who
                drafted them. A second accredited writer must independently verify the primary link first.
              </p>
            </div>

            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--text-primary)]">
                <ShieldCheck className="h-4 w-4 text-[var(--accent-red)] shrink-0" aria-hidden="true" />
                <span>2. Two-Writer Lock on Published Deletions</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                No single writer can silently erase an existing published record. Clicking{' '}
                <strong>Request Delete</strong> keeps the entry live until a different accredited writer
                independently confirms the deletion, with both actions logged permanently.
              </p>
            </div>

            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
              <div className="flex items-center gap-2 font-display text-xs font-bold text-[var(--text-primary)]">
                <FileCheck2 className="h-4 w-4 text-[var(--status-verified)] shrink-0" aria-hidden="true" />
                <span>3. Transparent &ldquo;Reviewed by&rdquo; Attribution</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Whenever another writer verifies a human-written or AI-extracted draft, both the original
                author (<strong>Editor</strong>) and the verifying peer (<strong>Reviewed by</strong>) appear
                publicly on the dossier entry using their chosen Pen Name or standardized desk name.
              </p>
            </div>
          </div>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 text-xs text-[var(--text-secondary)] leading-relaxed">
            <strong className="text-[var(--text-primary)]">Human-Written &amp; AI-Assisted Drafts:</strong>{' '}
            Accredited editors can author drafts manually from primary public records or use AI-assisted
            extraction. Both paths enforce primary <code>https://</code> links, Wayback snapshots, and
            unpublished draft staging prior to verification.
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 14: FAQ */}
      {/* ------------------------------------------------------------- */}
      <section id="faq" className="scroll-mt-24 space-y-4">
        <div className="flex items-baseline gap-2 border-b border-[var(--border-hairline)] pb-2">
          <span className="font-mono text-sm font-bold text-[var(--accent-blue)]">14.</span>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Frequently Asked Questions (FAQ)
          </h2>
        </div>

        <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {[
            {
              q: 'Is BantayRecord affiliated with any political candidate or government agency?',
              a: 'No. BantayRecord is completely independent and non-partisan, dedicated to transparent, unbiased public records.',
            },
            {
              q: 'Can a candidate or politician pay to hide bad records or boost their profile?',
              a: 'Never. Our Charter strictly bans all political advertising, sponsored candidate placements, and paid profile edits. Candidates appear strictly in official COMELEC ballot order.',
            },
            {
              q: 'Why do some entries list both "Editor" and "Reviewed by"?',
              a: 'BantayRecord disallows self-verification on sensitive or defamation-risk records (active COA Audit Flags, Ombudsman/court cases) and on deleting published records. When a second accredited writer verifies another writer’s work, both the original Editor and the peer Reviewer appear on the entry.',
            },
            {
              q: 'Why are there no candidate photos or flashy graphic posters?',
              a: 'BantayRecord is intentionally designed as a lightweight, text-first platform. This ensures that the entire page loads in under 1 second even for citizens using 3G/4G prepaid data with limited data buckets (total page weight is kept well under 500 KB).',
            },
            {
              q: 'How does the Highlight-to-Explain feature work?',
              a: 'Highlight any text on the page with your cursor or finger. A floating toolbar appears with options to get an instant plain-English definition, search the legal term on Google, or copy the text.',
            },
            {
              q: 'How can a candidate clear a COA audit flag or dispute a claim?',
              a: 'Sitting officials, challengers, and legal counsel may submit proof of settlement (such as a COA Notice of Settlement and Closure or court dismissal resolution) to records@domain.ph. Submissions are reviewed within 48 hours and attached directly to the record.',
            },
            {
              q: 'How does the platform ensure neutrality under Philippine law (RA 10175)?',
              a: 'We follow strict fair-report standards. All claims must be attributed directly to issuing institutions (e.g. "According to the COA 2025 Annual Audit Report..."). Emotional adjectives, insults, or partisan speculation are stripped before publication.',
            },
          ].map((item, idx) => (
            <div key={idx} className="p-5">
              <button
                type="button"
                onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between gap-4 text-left font-display text-sm font-bold text-[var(--text-primary)] cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 ${
                    expandedFaq === idx ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {expandedFaq === idx && (
                <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Action Card */}
      <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Ready to inspect your local ballot?
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Enter your barangay and see verified candidate records for May 8, 2028.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[var(--accent-blue)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <span>Launch Ballot Finder</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            to="/compare"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)]"
          >
            <span>Compare Candidates</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
