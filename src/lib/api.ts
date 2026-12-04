import type {
  ArchivedSource,
  BallotLookupResult,
  Candidate,
  CandidateDossierExtraction,
  CommunitySubmission,
  ContextTagDefinition,
  DocumentType,
  DonorLedgerEntry,
  DossierItem,
  DossierSectionType,
  DossierStatusBadge,
  EditorialAuditLogEntry,
  EditorProfile,
  EditorRole,
  LocationBarangay,
} from '../types';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function searchLocations(query: string): Promise<LocationBarangay[]> {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  return fetchJson<LocationBarangay[]>(`/api/locations?${params.toString()}`);
}

export async function getBallotForLocation(
  locationId: string | null,
  options?: {
    candidateType?: 'all' | 'incumbent' | 'challenger';
    activeCampaignMode?: boolean;
  }
): Promise<BallotLookupResult> {
  const params = new URLSearchParams();
  if (locationId) params.set('locationId', locationId);
  if (options?.candidateType) params.set('candidateType', options.candidateType);
  if (options?.activeCampaignMode !== undefined) {
    params.set('activeCampaignMode', String(options.activeCampaignMode));
  }
  return fetchJson<BallotLookupResult>(`/api/ballot?${params.toString()}`);
}

export async function getAllPublishedCandidates(): Promise<Candidate[]> {
  return fetchJson<Candidate[]>('/api/candidates');
}

export async function searchCandidates(query: string): Promise<Candidate[]> {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  return fetchJson<Candidate[]>(`/api/candidates?${params.toString()}`);
}

export async function getCandidateBySlug(
  slug: string
): Promise<{ candidate: Candidate; sources: ArchivedSource[] } | null> {
  const res = await fetch(`/api/candidates/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to load candidate dossier.');
  return (await res.json()) as { candidate: Candidate; sources: ArchivedSource[] };
}

export async function getCandidatesForCompare(slugs: string[]): Promise<Candidate[]> {
  const params = new URLSearchParams();
  if (slugs.length > 0) params.set('slugs', slugs.join(','));
  return fetchJson<Candidate[]>(`/api/compare?${params.toString()}`);
}

import { isValidPublicHttpsUrl, resolveWaybackUrl } from './civicGuards';

export { resolveWaybackUrl };

export function isValidHttpsUrl(url: string): boolean {
  return isValidPublicHttpsUrl(url);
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
      error: 'Mandatory URL Gate: A valid public https:// primary source URL is required.',
    };
  }
  if (!cleanSummary || cleanSummary.length > 280) {
    return {
      ok: false,
      error: 'Neutral summary must be between 1 and 280 characters.',
    };
  }

  try {
    const data = await fetchJson<{ ok: boolean; submission: CommunitySubmission }>(
      '/api/submissions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          summary: cleanSummary,
          source_url: payload.source_url.trim(),
        }),
      }
    );
    return data;
  } catch (err: unknown) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to submit correction.',
    };
  }
}

export async function getCharterData(): Promise<{
  donors: DonorLedgerEntry[];
  contextTags: ContextTagDefinition[];
  extractionRules: string[];
}> {
  return fetchJson('/api/charter');
}

export async function getAuthenticatedEditor(token: string): Promise<{
  editor: EditorProfile;
  firebaseSecondFactor: string | null;
}> {
  return fetchJson('/api/editorial/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function updateEditorProfileName(
  token: string,
  payload: {
    firstName?: string;
    middleInitial?: string;
    lastName?: string;
    penName?: string;
  }
): Promise<{ ok: boolean; editor: EditorProfile }> {
  return fetchJson('/api/editorial/profile', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function listInvitedEditors(token: string): Promise<{ editors: EditorProfile[] }> {
  return fetchJson('/api/editorial/editors', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function inviteEditor(
  token: string,
  payload: {
    email: string;
    role: EditorRole;
    firstName?: string;
    middleInitial?: string;
    lastName?: string;
    penName?: string;
    mfaEnforced: boolean;
  }
): Promise<{ ok: boolean; editor: EditorProfile }> {
  return fetchJson('/api/editorial/editors/invite', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function updateEditorRole(
  token: string,
  editorId: number,
  role: EditorRole
): Promise<{ ok: boolean; editor: EditorProfile }> {
  return fetchJson(`/api/editorial/editors/${editorId}/role`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ role }),
  });
}

export async function toggleEditorStatus(
  token: string,
  editorId: number,
  isActive: boolean
): Promise<{ ok: boolean; editor: EditorProfile }> {
  return fetchJson(`/api/editorial/editors/${editorId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ isActive }),
  });
}

export async function getEditorialQueue(token: string): Promise<{
  draftItems: Array<DossierItem & { candidate_name: string; candidate_slug: string }>;
  publishedItems: Array<DossierItem & { candidate_name: string; candidate_slug: string }>;
  communitySubmissions: CommunitySubmission[];
  auditLogs: EditorialAuditLogEntry[];
}> {
  return fetchJson('/api/editorial/queue', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export interface DiscoveredRecordSource {
  title: string;
  url: string;
  hostname: string;
  suggested_document_type: DocumentType;
}

export async function discoverCandidateRecords(
  token: string,
  payload: {
    candidate_id: string;
    focus?: 'all' | 'legislation' | 'projects' | 'audits';
  }
): Promise<{
  ok: boolean;
  candidateName: string;
  summary: string;
  discovered: DiscoveredRecordSource[];
}> {
  return fetchJson('/api/editorial/discover', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function extractWithGemini(
  token: string,
  payload: {
    candidate_id: string;
    source_url: string;
    raw_text?: string;
    document_type?: DocumentType;
  }
): Promise<{
  ok: boolean;
  extraction: CandidateDossierExtraction;
  archiveUrl: string;
  archivedLive: boolean;
  scrapedFromUrl?: boolean;
  scrapedVia?: 'live' | 'wayback' | 'manual';
  scrapedChars?: number;
  createdDraftsCount: number;
  createdDraftIds?: string[];
}> {
  return fetchJson('/api/editorial/extract', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function createManualDraft(
  token: string,
  payload: {
    candidate_id: string;
    section_type: DossierSectionType;
    title: string;
    factual_summary: string;
    status_badge: DossierStatusBadge;
    source_url: string;
    document_type?: DocumentType;
    source_title?: string;
    suggested_context_tag?: string | null;
    context_note?: string | null;
    budget_php?: string | null;
    timeline?: string | null;
    record_date?: string | null;
  }
): Promise<{ ok: boolean; item: DossierItem; archiveUrl: string; archivedLive: boolean }> {
  return fetchJson('/api/editorial/drafts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function publishEditorialDraft(
  token: string,
  draftId: string,
  updates: {
    title: string;
    factual_summary: string;
    status_badge: DossierStatusBadge;
    suggested_context_tag: string | null;
    context_note: string | null;
    record_date?: string | null;
  }
): Promise<{ ok: boolean; item: DossierItem }> {
  return fetchJson(`/api/editorial/drafts/${encodeURIComponent(draftId)}/publish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });
}

export async function editDossierItem(
  token: string,
  itemId: string,
  updates: {
    title: string;
    factual_summary: string;
    status_badge: DossierStatusBadge;
    suggested_context_tag: string | null;
    context_note: string | null;
    record_date?: string | null;
    save_draft?: boolean;
  }
): Promise<{ ok: boolean; item: DossierItem }> {
  return fetchJson(`/api/editorial/items/${encodeURIComponent(itemId)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });
}

export async function attachOfficialResponse(
  token: string,
  itemId: string,
  payload: {
    submitted_by: string;
    role_or_counsel: string;
    summary: string;
    submitted_at?: string;
    clearance_document_url?: string;
    verified_within_48h: boolean;
    status_badge?: DossierStatusBadge;
  }
): Promise<{ ok: boolean; item: DossierItem }> {
  return fetchJson(`/api/editorial/items/${encodeURIComponent(itemId)}/official-response`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteDossierItem(
  token: string,
  itemId: string
): Promise<{ ok: boolean; status: 'deleted' | 'pending_second_writer'; item?: DossierItem | null }> {
  return fetchJson(`/api/editorial/items/${encodeURIComponent(itemId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function cancelDeleteRequest(
  token: string,
  itemId: string
): Promise<{ ok: boolean; item: DossierItem }> {
  return fetchJson(`/api/editorial/items/${encodeURIComponent(itemId)}/cancel-delete`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function rejectEditorialDraft(token: string, draftId: string): Promise<void> {
  await fetchJson(`/api/editorial/drafts/${encodeURIComponent(draftId)}/reject`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function decideCommunitySubmission(
  token: string,
  submissionId: string,
  decision: 'approve' | 'reject',
  reviewer_note?: string
): Promise<{ ok: boolean; submission: CommunitySubmission; stagedAsDraft?: boolean }> {
  return fetchJson(`/api/editorial/submissions/${encodeURIComponent(submissionId)}/decision`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ decision, reviewer_note }),
  });
}

export async function explainCivicTerm(params: {
  text: string;
  context?: string;
  mode?: 'term' | 'incident';
}): Promise<{ ok: boolean; explanation: string; source: 'glossary' | 'ai' | 'fallback' }> {
  try {
    return await fetchJson<{ ok: boolean; explanation: string; source: 'glossary' | 'ai' | 'fallback' }>(
      '/api/explain',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      }
    );
  } catch (err: unknown) {
    return {
      ok: false,
      explanation: err instanceof Error ? err.message : 'Unable to generate explanation.',
      source: 'fallback',
    };
  }
}
