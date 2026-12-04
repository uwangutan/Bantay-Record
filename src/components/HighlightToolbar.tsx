import {
  Check,
  Copy,
  ExternalLink,
  HelpCircle,
  Loader2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { explainCivicTerm } from '../lib/api';

interface ToolbarPosition {
  top: number;
  left: number;
  placement: 'top' | 'bottom';
}

export function HighlightToolbar() {
  const [selectedText, setSelectedText] = useState<string>('');
  const [surroundingContext, setSurroundingContext] = useState<string>('');
  const [position, setPosition] = useState<ToolbarPosition | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Explanation state
  const [isExplaining, setIsExplaining] = useState<boolean>(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [explanationSource, setExplanationSource] = useState<'glossary' | 'ai' | 'fallback' | null>(null);
  const [explainError, setExplainError] = useState<string | null>(null);

  const toolbarRef = useRef<HTMLDivElement>(null);

  const handleSelection = useCallback(() => {
    // If user clicked inside our own toolbar or popover, don't clear or reposition
    if (toolbarRef.current && toolbarRef.current.contains(document.activeElement)) {
      return;
    }

    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      if (!explanation) {
        setPosition(null);
        setSelectedText('');
      }
      return;
    }

    const text = sel.toString().trim();
    if (text.length < 2 || text.length > 140) {
      if (!explanation) {
        setPosition(null);
        setSelectedText('');
      }
      return;
    }

    // Ignore selections inside input/textarea elements
    const anchorNode = sel.anchorNode;
    if (
      anchorNode &&
      anchorNode.parentElement &&
      ['INPUT', 'TEXTAREA'].includes(anchorNode.parentElement.tagName)
    ) {
      return;
    }

    try {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        return;
      }

      // Grab surrounding sentence as context if available
      let context = '';
      if (anchorNode && anchorNode.textContent) {
        context = anchorNode.textContent.slice(0, 300).trim();
      }

      const scrollX = window.scrollX || window.pageXOffset;
      const scrollY = window.scrollY || window.pageYOffset;

      const spaceAbove = rect.top;
      const placement: 'top' | 'bottom' = spaceAbove < 80 ? 'bottom' : 'top';

      const top =
        placement === 'top'
          ? rect.top + scrollY - 48
          : rect.bottom + scrollY + 8;
      const left = Math.max(12, Math.min(window.innerWidth - 300, rect.left + scrollX + rect.width / 2 - 140));

      setSelectedText(text);
      setSurroundingContext(context);
      setPosition({ top, left, placement });
      // Reset explanation if selection changed
      setIsExplaining(false);
      setExplanation(null);
      setExplainError(null);
      setCopied(false);
    } catch {
      // Ignore transient selection errors
    }
  }, [explanation]);

  useEffect(() => {
    const onMouseUp = () => {
      setTimeout(handleSelection, 20);
    };

    const onTouchEnd = () => {
      setTimeout(handleSelection, 100);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPosition(null);
        setSelectedText('');
        setExplanation(null);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        // If clicking outside toolbar, allow standard selection update
      }
    };

    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('touchend', onTouchEnd);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);

    return () => {
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [handleSelection]);

  const handleCopy = async () => {
    if (!selectedText) return;
    try {
      await navigator.clipboard.writeText(selectedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSearchGoogle = () => {
    if (!selectedText) return;
    const query = `${selectedText} Philippines legal meaning`;
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    window.open(searchUrl, '_blank', 'noopener,noreferrer');
  };

  const handleExplainAI = async () => {
    if (!selectedText || isExplaining) return;
    setIsExplaining(true);
    setExplainError(null);

    try {
      const res = await explainCivicTerm({
        text: selectedText,
        context: surroundingContext,
        mode: 'term',
      });
      setExplanation(res.explanation);
      setExplanationSource(res.source);
    } catch (err: unknown) {
      setExplainError(
        err instanceof Error ? err.message : 'Unable to generate explanation.'
      );
    } finally {
      setIsExplaining(false);
    }
  };

  const handleClose = () => {
    setPosition(null);
    setSelectedText('');
    setExplanation(null);
    setIsExplaining(false);
  };

  if (!position || !selectedText) return null;

  return (
    <div
      ref={toolbarRef}
      style={{
        position: 'absolute',
        top: `${position.top}px`,
        left: `${position.left}px`,
        zIndex: 60,
      }}
      className="animate-in fade-in zoom-in-95 duration-150"
      role="toolbar"
      aria-label="Highlight to Explain tools"
    >
      <div className="flex flex-col rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-lg shadow-black/15">
        {/* Floating Action Strip */}
        <div className="flex items-center gap-1 p-1 text-xs">
          {/* Explain with AI Button */}
          <button
            type="button"
            onClick={handleExplainAI}
            disabled={isExplaining}
            aria-label="Explain highlighted text in simple language"
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold text-[var(--accent-blue)] transition-colors hover:bg-[var(--bg-primary)] cursor-pointer disabled:opacity-50"
          >
            {isExplaining ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Explaining...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                <span>Explain Term</span>
              </>
            )}
          </button>

          <span className="h-4 w-px bg-[var(--border-hairline)]" aria-hidden="true" />

          {/* Search Google */}
          <button
            type="button"
            onClick={handleSearchGoogle}
            aria-label="Search definition on Google in a new tab"
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Search className="h-3 w-3" aria-hidden="true" />
            <span>Search Google</span>
            <ExternalLink className="h-2.5 w-2.5 opacity-60" aria-hidden="true" />
          </button>

          <span className="h-4 w-px bg-[var(--border-hairline)]" aria-hidden="true" />

          {/* Copy */}
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy highlighted text"
            className="inline-flex min-h-[32px] items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[var(--status-verified)]" aria-hidden="true" />
                <span className="text-[var(--status-verified)]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          {/* Close */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Dismiss highlight toolbar"
            className="inline-flex min-h-[32px] min-w-[28px] items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Inline Plain-Language Explanation Card */}
        {(explanation || explainError) && (
          <div className="w-[300px] border-t border-[var(--border-hairline)] bg-[var(--bg-primary)] p-3 text-xs space-y-2 sm:w-[340px]">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-1.5 text-[11px]">
              <span className="font-semibold text-[var(--text-primary)] truncate max-w-[200px]">
                "{selectedText}"
              </span>
              <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                {explanationSource === 'glossary'
                  ? 'Civic Glossary'
                  : explanationSource === 'ai'
                  ? 'AI Explanation'
                  : 'Plain Summary'}
              </span>
            </div>

            {explanation && (
              <p className="leading-relaxed text-[var(--text-secondary)]">
                {explanation}
              </p>
            )}

            {explainError && (
              <p className="text-[var(--accent-red)]">
                {explainError}
              </p>
            )}

            <div className="flex items-center justify-between pt-1 text-[10px] text-[var(--text-secondary)]">
              <span>Informational summary · Verify with primary sources</span>
              <button
                type="button"
                onClick={handleSearchGoogle}
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent-blue)] hover:underline cursor-pointer"
              >
                <span>Read more on Google &rarr;</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
