import { ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface DeskPaginationProps {
  totalItems: number;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  currentPage: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  itemLabel?: string;
}

function buildPageTokens(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const tokens: Array<number | 'ellipsis'> = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    tokens.push('ellipsis');
  }
  for (let p = windowStart; p <= windowEnd; p += 1) {
    tokens.push(p);
  }
  if (windowEnd < totalPages - 1) {
    tokens.push('ellipsis');
  }
  tokens.push(totalPages);
  return tokens;
}

export function DeskPagination({
  totalItems,
  pageSize,
  onPageSizeChange,
  currentPage,
  onPageChange,
  pageSizeOptions = [5, 10, 25, 50],
  itemLabel = 'entries',
}: DeskPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const [pageInput, setPageInput] = useState(String(safePage));

  useEffect(() => {
    setPageInput(String(safePage));
  }, [safePage]);

  if (totalItems === 0) {
    return null;
  }

  const startIdx = (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);
  const pageTokens = buildPageTokens(safePage, totalPages);

  const commitPageInput = (raw: string) => {
    const parsed = Number.parseInt(raw.trim(), 10);
    if (Number.isNaN(parsed)) {
      setPageInput(String(safePage));
      return;
    }
    const clamped = Math.min(Math.max(1, parsed), totalPages);
    setPageInput(String(clamped));
    if (clamped !== safePage) {
      onPageChange(clamped);
    }
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    commitPageInput(pageInput);
  };

  return (
    <div className="flex flex-col gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3 text-[var(--text-secondary)]">
        <span className="font-mono tabular-nums">
          Showing{' '}
          <strong className="font-semibold text-[var(--text-primary)]">
            {startIdx}–{endIdx}
          </strong>{' '}
          of <strong className="font-semibold text-[var(--text-primary)]">{totalItems}</strong>{' '}
          {itemLabel}
        </span>

        <label className="inline-flex items-center gap-1.5">
          <span>Per page</span>
          <select
            aria-label={`Items per page for ${itemLabel}`}
            value={pageSize}
            onChange={(e) => {
              const nextSize = Number.parseInt(e.target.value, 10);
              onPageSizeChange(nextSize);
              onPageChange(1);
            }}
            className="min-h-[32px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2 py-1 font-mono text-xs text-[var(--text-primary)]"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label="Previous page"
            className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Prev</span>
          </button>

          {pageTokens.map((token, index) =>
            token === 'ellipsis' ? (
              <span
                key={`ellipsis-${index}`}
                className="px-1.5 font-mono text-[var(--text-secondary)]"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={token}
                type="button"
                aria-label={`Page ${token}`}
                aria-current={token === safePage ? 'page' : undefined}
                onClick={() => onPageChange(token)}
                className={`min-h-[32px] min-w-[32px] rounded border px-2 py-1 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 cursor-pointer ${
                  token === safePage
                    ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:border-[var(--accent-blue)]'
                }`}
              >
                {token}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label="Next page"
            className="inline-flex min-h-[32px] items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleJumpSubmit} className="flex items-center gap-1.5">
          <label className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="whitespace-nowrap">Page</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={totalPages}
              aria-label={`Jump to page number for ${itemLabel}`}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={() => commitPageInput(pageInput)}
              className="w-16 min-h-[32px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2 py-1 text-center font-mono text-xs tabular-nums text-[var(--text-primary)]"
            />
            <span className="font-mono tabular-nums whitespace-nowrap">of {totalPages}</span>
          </label>
          <button
            type="submit"
            className="min-h-[32px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-blue)] hover:border-[var(--accent-blue)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Go
          </button>
        </form>
      </div>
    </div>
  );
}
