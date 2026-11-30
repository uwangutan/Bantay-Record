import { useEffect, useState } from 'react';
import { getCharterData } from '../lib/api';
import type { ContextTagDefinition, DonorLedgerEntry } from '../types';

export function CharterPage() {
  const [donors, setDonors] = useState<DonorLedgerEntry[]>([]);
  const [contextTags, setContextTags] = useState<ContextTagDefinition[]>([]);
  const [rules, setRules] = useState<string[]>([]);

  useEffect(() => {
    getCharterData().then((res) => {
      setDonors(res.donors);
      setContextTags(res.contextTags);
      setRules(res.extractionRules);
    });
  }, []);

  return (
    <div className="space-y-10">
      <header className="border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          Governance &amp; Open Methodology
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
          Editorial Independence &amp; Funding Charter
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Binding non-partisan governance pillars, annual public donor ledger above ₱10,000, AI
          extraction rules, and standardized Context Tag definitions.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
          AI Extraction &amp; Legal Guardrail Rules
        </h2>
        <ul className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {rules.map((rule, idx) => (
            <li key={idx} className="px-4 py-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              <span className="font-mono text-xs text-[var(--accent-blue)] mr-2">
                0{idx + 1}.
              </span>
              {rule}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
          Public Donor Ledger (&gt;₱10,000)
        </h2>
        <div className="overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] text-xs text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Contributor</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Amount (PHP)</th>
                <th className="px-4 py-3 font-semibold">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {donors.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)]">{d.donor_name}</td>
                  <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{d.category}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[var(--text-primary)]">
                    ₱{d.amount_php.toLocaleString('en-PH')}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{d.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
          Standardized Context Tag Definitions ({contextTags.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {contextTags.map((tag) => (
            <div
              key={tag.tag}
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
            >
              <p className="font-display text-sm font-semibold text-[var(--accent-blue)]">
                {tag.tag}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {tag.definition}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
