import {
  AI_EXTRACTION_GOVERNANCE_RULES,
  MOCK_CANDIDATES,
  MOCK_COMMUNITY_SUBMISSIONS,
  MOCK_CONTEXT_TAG_DEFINITIONS,
  MOCK_DONOR_LEDGER,
  MOCK_LOCATIONS,
  MOCK_SOURCES,
} from '../data/mockDb';
import type {
  ArchivedSource,
  BallotLookupResult,
  Candidate,
  CommunitySubmission,
  ContextTagDefinition,
  DonorLedgerEntry,
  DossierItem,
  DossierSectionType,
  LocationBarangay,
} from '../types';

function applyPublishLock(candidate: Candidate): Candidate {
  return {
    ...candidate,
    dossier_items: candidate.dossier_items.filter(
      (item) => item.editorial_status === 'published'
    ),
  };
}

function sortByBallotRule(list: Candidate[], activeCampaignMode: boolean): Candidate[] {
  return [...list].sort((a, b) => {
    if (activeCampaignMode && a.is_active_campaign_pinned !== b.is_active_campaign_pinned) {
      return a.is_active_campaign_pinned ? -1 : 1;
    }
    return a.ballot_number - b.ballot_number;
  });
}

export async function searchLocations(query: string): Promise<LocationBarangay[]> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return MOCK_LOCATIONS;
  }
  return MOCK_LOCATIONS.filter(
    (loc) =>
      loc.barangay.toLowerCase().includes(normalized) ||
      loc.city_municipality.toLowerCase().includes(normalized) ||
      loc.congressional_district.toLowerCase().includes(normalized) ||
      loc.province.toLowerCase().includes(normalized)
  );
}

export async function getBallotForLocation(
  locationId: string | null,
  options?: {
    candidateType?: 'all' | 'incumbent' | 'challenger';
    activeCampaignMode?: boolean;
  }
): Promise<BallotLookupResult> {
  const candidateType = options?.candidateType ?? 'all';
  const activeCampaignMode = options?.activeCampaignMode ?? true;

  const location = locationId
    ? MOCK_LOCATIONS.find((loc) => loc.id === locationId) ?? null
    : MOCK_LOCATIONS[0];

  const publishedPool = MOCK_CANDIDATES.map(applyPublishLock).filter((cand) =>
    candidateType === 'all' ? true : cand.candidate_type === candidateType
  );

  const national = sortByBallotRule(
    publishedPool.filter((c) => c.scope === 'national'),
    activeCampaignMode
  );

  const provincial = sortByBallotRule(
    publishedPool.filter(
      (c) =>
        c.scope === 'local' &&
        (c.office_sought === 'Governor' ||
          c.office_sought === 'Vice Governor' ||
          c.office_sought === 'Provincial Board') &&
        (!location || c.province === location.province)
    ),
    activeCampaignMode
  );

  const district = sortByBallotRule(
    publishedPool.filter(
      (c) =>
        c.scope === 'local' &&
        c.office_sought === 'District Representative' &&
        (!location || c.congressional_district === location.congressional_district)
    ),
    activeCampaignMode
  );

  const municipal = sortByBallotRule(
    publishedPool.filter(
      (c) =>
        c.scope === 'local' &&
        c.office_sought === 'City/Municipal Mayor' &&
        (!location || c.city_municipality === location.city_municipality)
    ),
    activeCampaignMode
  );

  return {
    location,
    national,
    provincial,
    district,
    municipal,
  };
}

export async function getAllPublishedCandidates(): Promise<Candidate[]> {
  return MOCK_CANDIDATES.map(applyPublishLock);
}

export async function getCandidateBySlug(
  slug: string
): Promise<{ candidate: Candidate; sources: ArchivedSource[] } | null> {
  const found = MOCK_CANDIDATES.find((c) => c.slug === slug);
  if (!found) {
    return null;
  }
  const locked = applyPublishLock(found);
  const usedSourceIds = new Set(locked.dossier_items.map((item) => item.source_id));
  const sources = MOCK_SOURCES.filter((src) => usedSourceIds.has(src.id));
  return {
    candidate: locked,
    sources: sources.length > 0 ? sources : MOCK_SOURCES.slice(0, 2),
  };
}

export async function getCandidatesForCompare(slugs: string[]): Promise<Candidate[]> {
  if (slugs.length === 0) {
    return MOCK_CANDIDATES.slice(0, 2).map(applyPublishLock);
  }
  return MOCK_CANDIDATES.filter((c) => slugs.includes(c.slug)).map(applyPublishLock);
}

export function isValidHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export async function submitCommunityCorrection(payload: {
  candidate_id: string;
  section_type: DossierSectionType;
  target_claim_title?: string;
  summary: string;
  source_url: string;
}): Promise<{ ok: boolean; error?: string; submission?: CommunitySubmission }> {
  const cleanSummary = payload.summary.trim();
  if (!isValidHttpsUrl(payload.source_url)) {
    return {
      ok: false,
      error: 'A valid public https:// primary source URL is required (No-Link-No-Claim Gate).',
    };
  }
  if (!cleanSummary || cleanSummary.length > 280) {
    return {
      ok: false,
      error: 'Neutral summary must be between 1 and 280 characters.',
    };
  }
  const candidate = MOCK_CANDIDATES.find((c) => c.id === payload.candidate_id);
  const newSubmission: CommunitySubmission = {
    id: `sub-${Date.now()}`,
    candidate_id: payload.candidate_id,
    candidate_name: candidate?.full_name ?? 'Unknown Candidate',
    section_type: payload.section_type,
    target_claim_title: payload.target_claim_title,
    summary: cleanSummary,
    source_url: payload.source_url.trim(),
    submitted_at: new Date().toISOString(),
    status: 'pending_review',
  };
  MOCK_COMMUNITY_SUBMISSIONS.unshift(newSubmission);
  return { ok: true, submission: newSubmission };
}

export async function getEditorialQueue(): Promise<{
  draftItems: Array<DossierItem & { candidate_name: string; candidate_slug: string }>;
  communitySubmissions: CommunitySubmission[];
}> {
  const draftItems: Array<DossierItem & { candidate_name: string; candidate_slug: string }> = [];
  for (const candidate of MOCK_CANDIDATES) {
    for (const item of candidate.dossier_items) {
      if (item.editorial_status !== 'published') {
        draftItems.push({
          ...item,
          candidate_name: candidate.full_name,
          candidate_slug: candidate.slug,
        });
      }
    }
  }
  return {
    draftItems,
    communitySubmissions: [...MOCK_COMMUNITY_SUBMISSIONS],
  };
}

export async function getCharterData(): Promise<{
  donors: DonorLedgerEntry[];
  contextTags: ContextTagDefinition[];
  extractionRules: string[];
}> {
  return {
    donors: MOCK_DONOR_LEDGER,
    contextTags: MOCK_CONTEXT_TAG_DEFINITIONS,
    extractionRules: AI_EXTRACTION_GOVERNANCE_RULES,
  };
}
