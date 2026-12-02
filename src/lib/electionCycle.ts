import type { Candidate } from '../types';

export interface CandidateElectionMeta {
  electionLabel: string;
  shortLabel: string;
}

const SLUG_ELECTION_MAP: Record<string, CandidateElectionMeta> = {
  'risa-hontiveros': {
    electionLabel: 'Elected May 9, 2022 (2022–2028 Term) · Next Election: May 8, 2028',
    shortLabel: '2022–2028 Term · Next Election: May 8, 2028',
  },
  'heidi-mendoza': {
    electionLabel: 'May 12, 2025 Election (Completed) · Next Election: May 8, 2028',
    shortLabel: 'May 12, 2025 Race (Completed)',
  },
  'gwendolyn-garcia': {
    electionLabel: 'May 12, 2025 Election (Completed) · 2022–2025 Incumbent Term',
    shortLabel: 'May 12, 2025 Race (Completed)',
  },
  'pamela-baricuatro': {
    electionLabel:
      'Elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
  },
  'rhea-gullas': {
    electionLabel:
      'Re-elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
  },
  'rachel-del-mar': {
    electionLabel:
      'Re-elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
  },
  'raymond-alvin-garcia': {
    electionLabel: 'May 12, 2025 Election (Completed) · 2024–2025 Incumbent Term',
    shortLabel: 'May 12, 2025 Race (Completed)',
  },
  'nestor-archival': {
    electionLabel:
      'Elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
  },
  'samsam-gullas': {
    electionLabel:
      'Re-elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
  },
};

export function getCandidateElectionMeta(
  candidate: Pick<Candidate, 'slug'>
): CandidateElectionMeta {
  return (
    SLUG_ELECTION_MAP[candidate.slug] ?? {
      electionLabel: 'May 12, 2025 Elections (Completed) · Next Election: May 8, 2028',
      shortLabel: 'May 12, 2025 Race (Completed)',
    }
  );
}
