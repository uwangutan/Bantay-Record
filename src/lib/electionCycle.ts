import type { Candidate } from '../types';

export interface GovernmentPositionRecord {
  role: string;
  period: string;
}

export interface CandidateElectionMeta {
  electionLabel: string;
  shortLabel: string;
  shortPositions: string;
  recentPositions: GovernmentPositionRecord[];
}

const SLUG_ELECTION_MAP: Record<string, CandidateElectionMeta> = {
  'risa-hontiveros': {
    electionLabel: 'Elected May 9, 2022 (2022–2028 Term) · Next Election: May 8, 2028',
    shortLabel: '2022–2028 Term · Next Election: May 8, 2028',
    shortPositions:
      'Recent govt roles: Senator (2016–Present) · Akbayan Party-list Rep (2004–2010)',
    recentPositions: [
      { role: 'Senator of the Philippines', period: '2016–Present (2nd term: 2022–2028)' },
      {
        role: 'Party-list Representative, Akbayan (13th & 14th Congress)',
        period: '2004–2010',
      },
      { role: 'Board Member, PhilHealth', period: 'Late 2000s (Appointive)' },
    ],
  },
  'heidi-mendoza': {
    electionLabel: 'May 12, 2025 Election (Completed) · Next Election: May 8, 2028',
    shortLabel: 'May 12, 2025 Race (Completed)',
    shortPositions:
      'Recent govt roles: COA Commissioner (2011–2015) · COA OIC Chair (2015)',
    recentPositions: [
      {
        role: 'Under-Secretary-General, UN Office of Internal Oversight Services',
        period: '2015–2019 (Public Oversight)',
      },
      { role: 'OIC Chairperson, Commission on Audit (COA)', period: 'Feb–Mar 2015' },
      { role: 'Commissioner, Commission on Audit (COA)', period: '2011–2015' },
    ],
  },
  'gwendolyn-garcia': {
    electionLabel: 'May 12, 2025 Election (Completed) · 2022–2025 Incumbent Term',
    shortLabel: 'May 12, 2025 Race (Completed)',
    shortPositions:
      'Recent govt roles: Cebu Governor (2019–2025, 2004–2012) · Cebu 3rd Dist. Rep (2013–2019)',
    recentPositions: [
      { role: 'Governor of Cebu', period: '2019–2025; 2004–2012' },
      { role: 'Deputy Speaker, House of Representatives', period: '2016–2018' },
      { role: 'District Representative, Cebu 3rd District', period: '2013–2019' },
    ],
  },
  'pamela-baricuatro': {
    electionLabel:
      'Elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
    shortPositions:
      'Recent govt roles: Cebu Governor (2025–Present) · No prior elected office before 2025',
    recentPositions: [
      { role: 'Governor of Cebu', period: 'Jun 2025–Present' },
      { role: 'Chairperson, Regional Development Council 7 (RDC 7)', period: 'Oct 2025–Present' },
      {
        role: 'Vice Chair for Ways & Means, League of Provinces (LPP)',
        period: 'Sep 2025–Present',
      },
    ],
  },
  'rhea-gullas': {
    electionLabel:
      'Re-elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
    shortPositions:
      'Recent govt roles: Cebu 1st Dist. Representative (2022–Present · 19th & 20th Congress)',
    recentPositions: [
      { role: 'District Representative, Cebu 1st District (20th Congress)', period: '2025–Present' },
      { role: 'District Representative, Cebu 1st District (19th Congress)', period: '2022–2025' },
    ],
  },
  'rachel-del-mar': {
    electionLabel:
      'Re-elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
    shortPositions:
      'Recent govt roles: Cebu City North Rep (2022–Present, 2010–2013) · MTRCB/CCP Board (2007–2009)',
    recentPositions: [
      {
        role: 'District Representative, Cebu City 1st (North) District',
        period: '2022–Present (19th & 20th Congress)',
      },
      {
        role: 'District Representative, Cebu City 1st District (15th Congress)',
        period: '2010–2013',
      },
      { role: 'Board Member, MTRCB & Cultural Center of the Philippines', period: '2007–2009' },
    ],
  },
  'raymond-alvin-garcia': {
    electionLabel: 'May 12, 2025 Election (Completed) · 2024–2025 Incumbent Term',
    shortLabel: 'May 12, 2025 Race (Completed)',
    shortPositions:
      'Recent govt roles: Cebu City Mayor (2024–2025) · Vice Mayor (2022–2024) · Councilor (2016–2022)',
    recentPositions: [
      { role: 'Mayor of Cebu City', period: 'May 2024–Jun 2025 (Acting May–Oct 2024)' },
      { role: 'Vice Mayor of Cebu City', period: '2022–2024' },
      { role: 'City Councilor, Cebu City North District', period: '2016–2022' },
      { role: 'Barangay Councilor, Brgy. Kamputhaw', period: '2010–2016' },
    ],
  },
  'nestor-archival': {
    electionLabel:
      'Elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
    shortPositions:
      'Recent govt roles: Cebu City Mayor (2025–Present) · Cebu City Councilor (multi-term, 1995–2025)',
    recentPositions: [
      { role: 'Mayor of Cebu City', period: 'Jun 2025–Present' },
      {
        role: 'City Councilor, Cebu City North District',
        period: '2019–2025; 2013–2016; 2001–2010; 1995–1998',
      },
      { role: 'Acting Vice Mayor of Cebu City', period: 'Dec 2015–Feb 2016' },
    ],
  },
  'samsam-gullas': {
    electionLabel:
      'Re-elected May 12, 2025 (Completed · 2025–2028 Term) · Next Election: May 8, 2028',
    shortLabel: 'Elected May 12, 2025 (Completed)',
    shortPositions:
      'Recent govt roles: Talisay City Mayor (2019–Present) · Cebu 1st Dist. Rep (2013–2019)',
    recentPositions: [
      { role: 'Mayor of Talisay City, Cebu', period: '2019–Present (3 consecutive terms)' },
      {
        role: 'District Representative, Cebu 1st District (16th & 17th Congress)',
        period: '2013–2019',
      },
    ],
  },
};

export function getCandidateElectionMeta(
  candidate: Pick<Candidate, 'slug' | 'office_sought' | 'candidate_type'>
): CandidateElectionMeta {
  return (
    SLUG_ELECTION_MAP[candidate.slug] ?? {
      electionLabel: 'May 12, 2025 Elections (Completed) · Next Election: May 8, 2028',
      shortLabel: 'May 12, 2025 Race (Completed)',
      shortPositions:
        candidate.candidate_type === 'incumbent'
          ? `Recent govt roles: Incumbent ${candidate.office_sought}`
          : 'Recent govt roles: Verified via public registry',
      recentPositions: [],
    }
  );
}
