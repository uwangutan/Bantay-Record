import { useEffect, useState } from 'react';
import { getCandidatesForCompare } from '../lib/api';
import { Link } from '../lib/router';
import type { Candidate } from '../types';

export function ComparePage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    getCandidatesForCompare(['roberto-kintanar', 'marco-villanueva']).then(setCandidates);
  }, []);

  return (
    <div className="space-y-6">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          Side-by-Side Comparison · Gate 1 Foundation
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
          Candidate Governance Comparison
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Evaluates 2–3 candidates competing in the same race across identical public-record
          metrics. Interactive race selector and full comparison matrix will be completed in their
          dedicated Stage 2 module gate.
        </p>
      </header>

      <div className="overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] text-xs text-[var(--text-secondary)]">
            <tr>
              <th className="px-4 py-3 font-semibold">Metric</th>
              {candidates.map((cand) => (
                <th key={cand.id} className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                  <Link to={`/candidate/${cand.slug}`} className="hover:text-[var(--accent-blue)] hover:underline">
                    {cand.full_name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            <tr>
              <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">Role / Track</td>
              {candidates.map((cand) => (
                <td key={cand.id} className="px-4 py-3 text-xs font-medium text-[var(--text-primary)]">
                  {cand.office_sought} · {cand.candidate_type === 'incumbent' ? 'Incumbent' : 'Challenger'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">Promises Completed</td>
              {candidates.map((cand) => (
                <td key={cand.id} className="px-4 py-3 font-mono text-xs tabular-nums text-[var(--text-primary)]">
                  {cand.summary_metrics.promises_completed} / {cand.summary_metrics.promises_total}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">Projects (Completed / Active)</td>
              {candidates.map((cand) => (
                <td key={cand.id} className="px-4 py-3 font-mono text-xs tabular-nums text-[var(--text-primary)]">
                  {cand.summary_metrics.projects_completed} / {cand.summary_metrics.projects_active}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">COA Audit Flags</td>
              {candidates.map((cand) => (
                <td key={cand.id} className="px-4 py-3 font-mono text-xs tabular-nums text-[var(--text-primary)]">
                  {cand.summary_metrics.coa_flags_count}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
