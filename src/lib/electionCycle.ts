import type { Candidate, ChallengerTierRecord, DossierItem } from '../types/civic.ts';

export interface GovernmentPositionRecord {
  role: string;
  period: string;
}

export interface TermPositionRecord {
  id: string;
  role: string;
  period: string;
  institution: string;
  termStatus: 'Current Term' | 'Completed Term' | 'Appointive / Prior Role' | '2025 Candidacy';
  startDate: string;
  endDate: string | null;
  linkedItemIds?: string[];
  linkedChallengerIds?: string[];
}

export interface CampaignWindowDates {
  start: string;
  end: string;
  electionDate: string;
}

export interface CandidateElectionMeta {
  electionLabel: string;
  shortLabel: string;
  shortPositions: string;
  isElectionCompleted?: boolean;
  campaignWindow?: CampaignWindowDates;
  recentPositions: GovernmentPositionRecord[];
  timelineTerms: TermPositionRecord[];
}

export interface CandidateTermTimelineGroup {
  term: TermPositionRecord;
  items: DossierItem[];
  challengerRecords: ChallengerTierRecord[];
}

const SLUG_ELECTION_MAP: Record<string, CandidateElectionMeta> = {
  'dummy-record': {
    electionLabel:
      'Dummy Record · 2026 Active Campaign (Nov 16 – Dec 30, 2026 · Election: Dec 31, 2026)',
    shortLabel: '2026 Active Campaign (Dummy Record · Nov 16 – Dec 30, 2026)',
    shortPositions: 'Dummy record for testing active campaign pinning (dated 2026)',
    isElectionCompleted: false,
    campaignWindow: {
      start: '2026-11-16',
      end: '2026-12-30',
      electionDate: '2026-12-31',
    },
    recentPositions: [
      {
        role: 'Dummy Record — Sample 2026 Active Campaign Entry',
        period: 'Nov 16 – Dec 30, 2026 (Demo Active Campaign)',
      },
    ],
    timelineTerms: [
      {
        id: 'dummy-2026-campaign',
        role: 'Dummy Record — 2026 Active Campaign Window',
        period: 'Nov 16 – Dec 31, 2026',
        institution: 'Dummy Record Test Entry (2026 Active Campaign)',
        termStatus: 'Current Term',
        startDate: '2026-11-16',
        endDate: '2026-12-31',
        linkedItemIds: ['item-dummy-record-1'],
      },
    ],
  },
  'risa-hontiveros': {
    electionLabel: 'Elected May 9, 2022 (2022–2028 Term) · Next Election: May 8, 2028',
    shortLabel: '2022–2028 Term · Next Election: May 8, 2028',
    shortPositions:
      'Recent govt roles: Senator (2016–Present) · Akbayan Party-list Rep (2004–2010)',
    campaignWindow: {
      start: '2028-02-08',
      end: '2028-05-06',
      electionDate: '2028-05-08',
    },
    recentPositions: [
      { role: 'Senator of the Philippines', period: '2016–Present (2nd term: 2022–2028)' },
      {
        role: 'Party-list Representative, Akbayan (13th & 14th Congress)',
        period: '2004–2010',
      },
      { role: 'Board Member, PhilHealth', period: 'Late 2000s (Appointive)' },
    ],
    timelineTerms: [
      {
        id: 'senate-2nd-term',
        role: 'Senator of the Philippines (2nd Term)',
        period: 'Jun 2022–Present (2022–2028)',
        institution: 'Senate of the Philippines · 19th & 20th Congress',
        termStatus: 'Current Term',
        startDate: '2022-06-30',
        endDate: null,
      },
      {
        id: 'senate-1st-term',
        role: 'Senator of the Philippines (1st Term)',
        period: 'Jun 2016–Jun 2022',
        institution: 'Senate of the Philippines · 17th & 18th Congress',
        termStatus: 'Completed Term',
        startDate: '2016-06-30',
        endDate: '2022-06-30',
        linkedItemIds: ['item-hontiveros-6'],
      },
      {
        id: 'akbayan-rep',
        role: 'Party-list Representative, Akbayan',
        period: 'Jun 2004–Jun 2010',
        institution: 'House of Representatives · 13th & 14th Congress',
        termStatus: 'Completed Term',
        startDate: '2004-06-30',
        endDate: '2010-06-30',
      },
      {
        id: 'philhealth-board',
        role: 'Board Member, PhilHealth',
        period: 'Late 2000s',
        institution: 'Philippine Health Insurance Corporation',
        termStatus: 'Appointive / Prior Role',
        startDate: '2006-01-01',
        endDate: '2009-12-31',
      },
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
    timelineTerms: [
      {
        id: 'senate-bid-2025',
        role: 'Independent Senatorial Candidate',
        period: '2025 National Elections',
        institution: 'May 12, 2025 National Ballot (21st Nationwide)',
        termStatus: '2025 Candidacy',
        startDate: '2024-10-01',
        endDate: '2025-05-31',
        linkedItemIds: ['item-mendoza-1'],
      },
      {
        id: 'un-oios',
        role: 'Under-Secretary-General, UN OIOS',
        period: '2015–2019',
        institution: 'United Nations Office of Internal Oversight Services',
        termStatus: 'Appointive / Prior Role',
        startDate: '2015-10-01',
        endDate: '2019-12-31',
        linkedChallengerIds: ['chal-mendoza-t2'],
      },
      {
        id: 'coa-oic-chair',
        role: 'OIC Chairperson, Commission on Audit (COA)',
        period: 'Feb–Mar 2015',
        institution: 'Commission on Audit, Republic of the Philippines',
        termStatus: 'Completed Term',
        startDate: '2015-02-01',
        endDate: '2015-03-31',
      },
      {
        id: 'coa-commissioner',
        role: 'Commissioner, Commission on Audit (COA)',
        period: '2011–2015',
        institution: 'Commission on Audit, Republic of the Philippines',
        termStatus: 'Completed Term',
        startDate: '2011-01-01',
        endDate: '2015-02-01',
        linkedChallengerIds: ['chal-mendoza-t1'],
      },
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
    timelineTerms: [
      {
        id: 'cebu-gov-2022-2025',
        role: 'Governor of Cebu (2022–2025 Term)',
        period: 'Jun 2022–Jun 2025',
        institution: 'Provincial Government of Cebu',
        termStatus: 'Completed Term',
        startDate: '2022-05-01',
        endDate: '2025-06-30',
        linkedItemIds: ['item-garcia-1', 'item-garcia-2', 'item-garcia-3', 'item-garcia-4'],
      },
      {
        id: 'cebu-gov-2019-2022',
        role: 'Governor of Cebu (2019–2022 Term)',
        period: 'Jun 2019–Jun 2022',
        institution: 'Provincial Government of Cebu',
        termStatus: 'Completed Term',
        startDate: '2019-06-30',
        endDate: '2022-04-30',
      },
      {
        id: 'cebu-3rd-rep-2013-2019',
        role: 'District Representative, Cebu 3rd District & Deputy Speaker',
        period: 'Jun 2013–Jun 2019',
        institution: 'House of Representatives · 16th & 17th Congress (Deputy Speaker 2016–2018)',
        termStatus: 'Completed Term',
        startDate: '2013-06-30',
        endDate: '2019-06-30',
      },
      {
        id: 'cebu-gov-2004-2012',
        role: 'Governor of Cebu (Earlier Terms)',
        period: 'Jun 2004–Dec 2012',
        institution: 'Provincial Government of Cebu · 3 Elected Terms',
        termStatus: 'Completed Term',
        startDate: '2004-06-30',
        endDate: '2012-12-31',
      },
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
    timelineTerms: [
      {
        id: 'cebu-gov-2025-present',
        role: 'Governor of Cebu (2025–2028 Term)',
        period: 'Jun 2025–Present',
        institution: 'Provincial Government of Cebu · RDC 7 Chair & LPP Vice Chair',
        termStatus: 'Current Term',
        startDate: '2025-06-30',
        endDate: null,
        linkedItemIds: ['item-baricuatro-1'],
        linkedChallengerIds: ['chal-baricuatro-t2'],
      },
      {
        id: 'cebu-gov-bid-2025',
        role: '2025 Gubernatorial Candidate & Civic Non-Profit Founder',
        period: 'Pre-Jun 2025',
        institution: 'May 12, 2025 Cebu Gubernatorial Ballot · Simply Share Foundation Inc.',
        termStatus: '2025 Candidacy',
        startDate: '2015-01-01',
        endDate: '2025-06-29',
        linkedItemIds: ['item-baricuatro-2'],
        linkedChallengerIds: ['chal-baricuatro-t1'],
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
    timelineTerms: [
      {
        id: 'cebu1-20th-congress',
        role: 'District Representative, Cebu 1st District (20th Congress)',
        period: 'Jun 2025–Present',
        institution: 'House of Representatives · 20th Congress',
        termStatus: 'Current Term',
        startDate: '2025-06-30',
        endDate: null,
        linkedItemIds: ['item-gullas-rhea-1'],
      },
      {
        id: 'cebu1-19th-congress',
        role: 'District Representative, Cebu 1st District (19th Congress)',
        period: 'Jun 2022–Jun 2025',
        institution: 'House of Representatives · 19th Congress',
        termStatus: 'Completed Term',
        startDate: '2022-06-30',
        endDate: '2025-06-30',
        linkedItemIds: ['item-gullas-rhea-2', 'item-gullas-rhea-3', 'item-gullas-rhea-4'],
      },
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
    timelineTerms: [
      {
        id: 'cebucity1-20th-congress',
        role: 'District Representative, Cebu City 1st (North) District (20th Congress)',
        period: 'Jun 2025–Present',
        institution: 'House of Representatives · 20th Congress',
        termStatus: 'Current Term',
        startDate: '2025-06-30',
        endDate: null,
      },
      {
        id: 'cebucity1-19th-congress',
        role: 'District Representative, Cebu City 1st (North) District (19th Congress)',
        period: 'Jun 2022–Jun 2025',
        institution: 'House of Representatives · 19th Congress',
        termStatus: 'Completed Term',
        startDate: '2022-06-30',
        endDate: '2025-06-30',
        linkedItemIds: ['item-delmar-1', 'item-delmar-2', 'item-delmar-3', 'item-delmar-4', 'item-delmar-5'],
      },
      {
        id: 'cebucity1-15th-congress',
        role: 'District Representative, Cebu City 1st District (15th Congress)',
        period: 'Jun 2010–Jun 2013',
        institution: 'House of Representatives · 15th Congress',
        termStatus: 'Completed Term',
        startDate: '2010-06-30',
        endDate: '2013-06-30',
      },
      {
        id: 'mtrcb-ccp-board',
        role: 'Board Member, MTRCB & Cultural Center of the Philippines',
        period: '2007–2009',
        institution: 'MTRCB & CCP Board of Trustees',
        termStatus: 'Appointive / Prior Role',
        startDate: '2007-01-01',
        endDate: '2009-12-31',
      },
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
    timelineTerms: [
      {
        id: 'cebucity-mayor-2024-2025',
        role: 'Mayor of Cebu City',
        period: 'May 2024–Jun 2025 (Acting May–Oct 2024)',
        institution: 'Cebu City Government',
        termStatus: 'Completed Term',
        startDate: '2024-05-01',
        endDate: '2025-06-30',
        linkedItemIds: [
          'item-raymond-1',
          'item-raymond-2',
          'item-raymond-3',
          'item-raymond-4',
          'item-raymond-5',
          'item-raymond-6',
          'item-raymond-7',
        ],
      },
      {
        id: 'cebucity-vm-2022-2024',
        role: 'Vice Mayor of Cebu City',
        period: 'Jun 2022–May 2024',
        institution: 'Sangguniang Panlungsod of Cebu City',
        termStatus: 'Completed Term',
        startDate: '2022-06-30',
        endDate: '2024-04-30',
      },
      {
        id: 'cebucity-councilor-2016-2022',
        role: 'City Councilor, Cebu City North District',
        period: 'Jun 2016–Jun 2022',
        institution: 'Sangguniang Panlungsod of Cebu City · 2 Terms',
        termStatus: 'Completed Term',
        startDate: '2016-06-30',
        endDate: '2022-06-30',
      },
      {
        id: 'kamputhaw-kagawad-2010-2016',
        role: 'Barangay Councilor, Brgy. Kamputhaw',
        period: '2010–2016',
        institution: 'Barangay Council of Kamputhaw, Cebu City',
        termStatus: 'Completed Term',
        startDate: '2010-01-01',
        endDate: '2016-06-30',
      },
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
    timelineTerms: [
      {
        id: 'cebucity-mayor-2025-present',
        role: 'Mayor of Cebu City (2025–2028 Term)',
        period: 'Jun 2025–Present',
        institution: 'Cebu City Government',
        termStatus: 'Current Term',
        startDate: '2025-06-30',
        endDate: null,
        linkedItemIds: ['item-archival-1'],
      },
      {
        id: 'cebucity-councilor-multi',
        role: 'City Councilor, Cebu City North District',
        period: '2019–2025; 2013–2016; 2001–2010; 1995–1998',
        institution: 'Sangguniang Panlungsod of Cebu City · Multi-Term',
        termStatus: 'Completed Term',
        startDate: '1995-06-30',
        endDate: '2025-06-29',
        linkedChallengerIds: ['chal-archival-t2'],
      },
      {
        id: 'cebucity-acting-vm',
        role: 'Acting Vice Mayor of Cebu City',
        period: 'Dec 2015–Feb 2016',
        institution: 'Sangguniang Panlungsod of Cebu City',
        termStatus: 'Appointive / Prior Role',
        startDate: '2015-12-01',
        endDate: '2016-02-29',
      },
      {
        id: 'prc-electrical-engineer',
        role: 'Licensed Electrical Engineer (PRC Registry)',
        period: 'Pre-1995–Present',
        institution: 'Professional Regulation Commission · 16th Place National Board Exam',
        termStatus: 'Appointive / Prior Role',
        startDate: '1980-01-01',
        endDate: '1995-06-29',
        linkedChallengerIds: ['chal-archival-t1'],
      },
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
    timelineTerms: [
      {
        id: 'talisay-mayor-2019-present',
        role: 'Mayor of Talisay City, Cebu (3 Consecutive Terms)',
        period: 'Jun 2019–Present (2019–2022; 2022–2025; 2025–2028)',
        institution: 'City Government of Talisay, Cebu',
        termStatus: 'Current Term',
        startDate: '2019-06-30',
        endDate: null,
        linkedItemIds: ['item-samsam-1', 'item-samsam-2'],
      },
      {
        id: 'cebu1-rep-2013-2019',
        role: 'District Representative, Cebu 1st District (16th & 17th Congress)',
        period: 'Jun 2013–Jun 2019',
        institution: 'House of Representatives · 16th & 17th Congress',
        termStatus: 'Completed Term',
        startDate: '2013-06-30',
        endDate: '2019-06-30',
        linkedItemIds: ['item-samsam-3'],
      },
    ],
  },
};

export const NEXT_CAMPAIGN_WINDOW = {
  // Official COMELEC campaign periods for the May 8, 2028 National & Local Elections
  // (90 days prior for national posts, 45 days prior for local posts, ending 2 days before Election Day).
  nationalStart: '2028-02-08',
  localStart: '2028-03-24',
  end: '2028-05-06',
};

export function isWithinActiveCampaignWindow(
  scope: 'national' | 'local' = 'national',
  referenceDate: Date = new Date()
): boolean {
  const isoDate = referenceDate.toISOString().slice(0, 10);
  const start =
    scope === 'national' ? NEXT_CAMPAIGN_WINDOW.nationalStart : NEXT_CAMPAIGN_WINDOW.localStart;
  return isoDate >= start && isoDate <= NEXT_CAMPAIGN_WINDOW.end;
}

export function hasAnyActiveCampaignWindow(referenceDate: Date = new Date()): boolean {
  if (
    isWithinActiveCampaignWindow('national', referenceDate) ||
    isWithinActiveCampaignWindow('local', referenceDate)
  ) {
    return true;
  }
  const isoDate = referenceDate.toISOString().slice(0, 10);
  return Object.values(SLUG_ELECTION_MAP).some(
    (meta) =>
      meta.isElectionCompleted === false &&
      Boolean(meta.campaignWindow) &&
      isoDate >= meta.campaignWindow!.start &&
      isoDate <= meta.campaignWindow!.end
  );
}

export function getCandidateElectionMeta(
  candidate: Pick<Candidate, 'slug' | 'office_sought' | 'candidate_type'>
): CandidateElectionMeta {
  const mapped = SLUG_ELECTION_MAP[candidate.slug];
  if (mapped) {
    return {
      isElectionCompleted: true,
      ...mapped,
    };
  }
  return {
    electionLabel: 'May 12, 2025 Elections (Completed) · Next Election: May 8, 2028',
    shortLabel: 'May 12, 2025 Race (Completed)',
    shortPositions:
      candidate.candidate_type === 'incumbent'
        ? `Recent govt roles: Incumbent ${candidate.office_sought}`
        : 'Recent govt roles: Verified via public registry',
    isElectionCompleted: !isWithinActiveCampaignWindow('national'),
    recentPositions: [],
    timelineTerms: [
      {
        id: 'default-office-term',
        role:
          candidate.candidate_type === 'incumbent'
            ? candidate.office_sought
            : `${candidate.office_sought} Candidate`,
        period: '2025–Present',
        institution: 'Public Accountability Record',
        termStatus: candidate.candidate_type === 'incumbent' ? 'Current Term' : '2025 Candidacy',
        startDate: '2022-01-01',
        endDate: null,
      },
    ],
  };
}

export function isCandidateCampaignActive(
  candidate: Pick<
    Candidate,
    'slug' | 'office_sought' | 'candidate_type' | 'scope' | 'is_active_campaign_pinned'
  >,
  referenceDate: Date = new Date()
): boolean {
  if (!candidate.is_active_campaign_pinned) return false;
  const meta = getCandidateElectionMeta(candidate);
  if (meta.isElectionCompleted) return false;
  if (meta.campaignWindow) {
    const isoDate = referenceDate.toISOString().slice(0, 10);
    return isoDate >= meta.campaignWindow.start && isoDate <= meta.campaignWindow.end;
  }
  return isWithinActiveCampaignWindow(candidate.scope, referenceDate);
}

function extractTimelineYearRange(timeline?: string | null): { start: number; end: number } | null {
  if (!timeline) return null;
  const matches = timeline.match(/\b(19|20)\d{2}\b/g);
  if (!matches || matches.length === 0) return null;
  const years = matches.map((y) => Number(y));
  return {
    start: Math.min(...years),
    end: Math.max(...years),
  };
}

function getSortableItemDate(item: DossierItem): string {
  return item.record_date || item.verified_at || '9999-12-31';
}

export function buildCandidateTermTimeline(
  candidate: Candidate
): CandidateTermTimelineGroup[] {
  const meta = getCandidateElectionMeta(candidate);
  const terms = meta.timelineTerms;

  const groupsMap = new Map<string, CandidateTermTimelineGroup>();
  for (const term of terms) {
    groupsMap.set(term.id, {
      term,
      items: [],
      challengerRecords: [],
    });
  }

  const unassignedItems: DossierItem[] = [];
  const unassignedChallengerRecords: ChallengerTierRecord[] = [];

  for (const item of candidate.dossier_items) {
    // 1. Explicit ID assignment (e.g., post-term COA or Ombudsman audits covering that term)
    const explicitTerm = terms.find((t) => t.linkedItemIds?.includes(item.id));
    if (explicitTerm) {
      groupsMap.get(explicitTerm.id)!.items.push(item);
      continue;
    }

    // 2. Date-range matching via item.record_date
    const recDate = item.record_date?.trim();
    if (recDate && /^\d{4}-\d{2}-\d{2}$/.test(recDate)) {
      const matchedByDate = terms.find((t) => {
        const end = t.endDate ?? '9999-12-31';
        return recDate >= t.startDate && recDate <= end;
      });
      if (matchedByDate) {
        groupsMap.get(matchedByDate.id)!.items.push(item);
        continue;
      }
    }

    // 3. Fallback matching via item.timeline year range
    const range = extractTimelineYearRange(item.timeline);
    if (range) {
      const matchedByTimeline = terms.find((t) => {
        const startYr = Number(t.startDate.slice(0, 4));
        const endYr = t.endDate ? Number(t.endDate.slice(0, 4)) : 9999;
        return range.end >= startYr && range.start <= endYr;
      });
      if (matchedByTimeline) {
        groupsMap.get(matchedByTimeline.id)!.items.push(item);
        continue;
      }
    }

    unassignedItems.push(item);
  }

  for (const rec of candidate.challenger_records ?? []) {
    const explicitTerm = terms.find((t) => t.linkedChallengerIds?.includes(rec.id));
    if (explicitTerm) {
      groupsMap.get(explicitTerm.id)!.challengerRecords.push(rec);
    } else if (terms.length > 0) {
      unassignedChallengerRecords.push(rec);
    }
  }

  const groups = terms.map((term) => {
    const grp = groupsMap.get(term.id)!;
    grp.items.sort((a, b) => getSortableItemDate(a).localeCompare(getSortableItemDate(b)));
    return grp;
  });

  if (unassignedItems.length > 0 || unassignedChallengerRecords.length > 0) {
    unassignedItems.sort((a, b) => getSortableItemDate(a).localeCompare(getSortableItemDate(b)));
    groups.push({
      term: {
        id: 'other-public-records',
        role: 'Additional Public Records & Prior Citations',
        period: 'Other / Multi-Term',
        institution: 'General Public Record Archive',
        termStatus: 'Appointive / Prior Role',
        startDate: '1900-01-01',
        endDate: null,
      },
      items: unassignedItems,
      challengerRecords: unassignedChallengerRecords,
    });
  }

  return groups;
}
