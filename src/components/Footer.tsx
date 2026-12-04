import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { Link } from '../lib/router';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-colors duration-200">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-base font-bold text-[var(--text-primary)]">
              BantayRecord
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              Non-partisan Philippine voter intelligence platform. Objective public records with zero
              political advertising or paid placements.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display text-xs font-semibold tracking-wide text-[var(--text-primary)]">
              Platform Routes
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link to="/" className="hover:text-[var(--accent-blue)] hover:underline">
                  Barangay-to-Ballot Finder
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-[var(--accent-blue)] hover:underline">
                  Side-by-Side Comparison
                </Link>
              </li>
              <li>
                <Link to="/charter" className="hover:text-[var(--accent-blue)] hover:underline">
                  Editorial &amp; Funding Charter
                </Link>
              </li>
              <li>
                <Link to="/guide" className="hover:text-[var(--accent-blue)] hover:underline">
                  User Guide &amp; Civic Handbook
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-display text-xs font-semibold tracking-wide text-[var(--text-primary)]">
              Official Response &amp; Dispute Channel
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              Public officials, candidates, and legal counsel may submit lifted COA notices,
              dismissed case clearances, or Right-of-Reply statements for 48-hour review under our
              neutral attribution standards.
            </p>
            <a
              href="mailto:records@domain.ph?subject=Official%20Response%20%2F%20Record%20Clarification"
              className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 font-mono text-xs font-medium text-[var(--accent-blue)] transition-colors hover:border-[var(--accent-blue)]"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>records@domain.ph</span>
            </a>
          </div>
        </div>

        <div className="mt-8 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <strong className="font-semibold text-[var(--text-primary)]">
            Research &amp; Verification Note:{' '}
          </strong>
          BantayRecord summaries and plain-language explanations are meant to help orient voters, not
          replace your own research. Summaries are not exhaustive and may be incomplete or imperfect
          as public records evolve—please open the linked primary sources, Wayback snapshots, and
          official filings to verify facts directly before deciding.
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[var(--status-verified)] shrink-0" aria-hidden="true" />
            <span>
              Direct Source Attribution · Wayback Machine Archiving · Human Editorial Review
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span>Verified Public Records &amp; Wayback Citations</span>
            <Link
              to="/admin/desk"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] hover:underline"
            >
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Staff Desk</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
