import { and, desc, eq, inArray, isNull, ne } from 'drizzle-orm';
import {
  AI_EXTRACTION_GOVERNANCE_RULES,
  MOCK_CONTEXT_TAG_DEFINITIONS,
  MOCK_DONOR_LEDGER,
} from '../data/mockDb.ts';
import { isSensitiveDossierRecord } from '../lib/editorialRules.ts';
import { isCandidateCampaignActive } from '../lib/electionCycle.ts';
import { formatStandardizedEditorName } from '../lib/nameFormat.ts';
import type {
  ArchivedSource,
  BallotLookupResult,
  Candidate,
  CandidateDossierExtraction,
  CommunitySubmission,
  DossierItem,
  DossierSectionType,
  DossierStatusBadge,
  EditorialAuditLogEntry,
  EditorProfile,
  EditorRole,
  LocationBarangay,
  OfficialResponseEntry,
} from '../types/civic.ts';
import { db } from './index.ts';
import {
  candidates,
  communitySubmissions,
  dossierItems,
  editorialAuditLogs,
  editors,
  locations,
  sources,
} from './schema.ts';
import { ensureDatabaseSeeded } from './seed.ts';

export class PeerVerificationError extends Error {
  statusCode = 403;
}

function mapLocationRow(row: typeof locations.$inferSelect): LocationBarangay {
  return {
    id: row.id,
    province: row.province,
    city_municipality: row.cityMunicipality,
    congressional_district: row.congressionalDistrict,
    barangay: row.barangay,
    psgc_code: row.psgcCode,
  };
}

function mapSourceRow(row: typeof sources.$inferSelect): ArchivedSource {
  return {
    id: row.id,
    title: row.title,
    publisher: row.publisher,
    document_type: row.documentType as ArchivedSource['document_type'],
    published_date: row.publishedDate,
    original_url: row.originalUrl,
    archive_url: row.archiveUrl,
    snapshot_timestamp: row.snapshotTimestamp,
    is_primary_live: row.isPrimaryLive,
  };
}

function resolveEditorAttribution(editor: typeof editors.$inferSelect | undefined): string | undefined {
  if (!editor) return undefined;
  return editor.penName?.trim() || editor.displayName;
}

function isSameWriterAsRecord(
  row: typeof dossierItems.$inferSelect,
  editor: EditorProfile
): boolean {
  const authorId = row.authoredByEditorId ?? row.verifiedByEditorId;
  if (authorId !== null && authorId !== undefined) {
    return authorId === editor.id;
  }
  if (
    row.verifiedBy &&
    (row.verifiedBy === editor.display_name ||
      (editor.pen_name && row.verifiedBy === editor.pen_name))
  ) {
    return true;
  }
  return false;
}

function mapDossierItemRow(
  row: typeof dossierItems.$inferSelect,
  editorsById?: Map<number, typeof editors.$inferSelect>
): DossierItem {
  const authorId = row.authoredByEditorId ?? row.verifiedByEditorId ?? row.updatedByEditorId ?? null;
  const authorRow = authorId !== null ? editorsById?.get(authorId) : undefined;
  const resolvedVerifiedBy = resolveEditorAttribution(authorRow) ?? row.verifiedBy ?? undefined;

  const reviewerRow =
    row.reviewedByEditorId !== null && row.reviewedByEditorId !== undefined
      ? editorsById?.get(row.reviewedByEditorId)
      : undefined;
  const resolvedReviewedBy = row.reviewedByEditorId
    ? (resolveEditorAttribution(reviewerRow) ?? row.reviewedBy ?? null)
    : (row.reviewedBy ?? null);

  const deletionRequesterRow =
    row.deletionRequestedByEditorId !== null && row.deletionRequestedByEditorId !== undefined
      ? editorsById?.get(row.deletionRequestedByEditorId)
      : undefined;
  const resolvedDeletionRequester = row.deletionRequestedByEditorId
    ? (resolveEditorAttribution(deletionRequesterRow) ?? row.deletionRequestedBy ?? null)
    : (row.deletionRequestedBy ?? null);

  return {
    id: row.id,
    candidate_id: row.candidateId,
    section_type: row.sectionType as DossierSectionType,
    title: row.title,
    factual_summary: row.factualSummary,
    status_badge: row.statusBadge as DossierStatusBadge,
    suggested_context_tag: row.suggestedContextTag,
    context_note: row.contextNote,
    budget_php: row.budgetPhp,
    timeline: row.timeline,
    record_date: row.recordDate ?? undefined,
    source_id: row.sourceId,
    source_url: row.sourceUrl,
    archive_url: row.archiveUrl ?? undefined,
    editorial_status: row.editorialStatus as DossierItem['editorial_status'],
    authored_by_editor_id: authorId,
    verified_by: resolvedVerifiedBy,
    editor_pen_name: authorRow?.penName ?? null,
    verified_by_editor_id: row.verifiedByEditorId,
    verified_at: row.verifiedAt ?? undefined,
    reviewed_by: resolvedReviewedBy,
    reviewer_pen_name: reviewerRow?.penName ?? null,
    reviewed_by_editor_id: row.reviewedByEditorId ?? null,
    reviewed_at: row.reviewedAt ?? null,
    pending_action: row.pendingAction === 'delete' ? 'delete' : null,
    deletion_requested_by: resolvedDeletionRequester,
    deletion_requested_by_editor_id: row.deletionRequestedByEditorId ?? null,
    deletion_requested_at: row.deletionRequestedAt
      ? row.deletionRequestedAt.toISOString()
      : null,
    updated_by_editor_id: row.updatedByEditorId ?? null,
    updated_at: row.updatedAt ? row.updatedAt.toISOString() : undefined,
    community_verified: row.communityVerified,
    official_response: row.officialResponse,
  };
}

function mapCandidateRow(
  row: typeof candidates.$inferSelect,
  items: DossierItem[]
): Candidate {
  return {
    id: row.id,
    slug: row.slug,
    ballot_number: row.ballotNumber,
    full_name: row.fullName,
    ballot_name: row.ballotName,
    party_or_coalition: row.partyOrCoalition,
    office_sought: row.officeSought as Candidate['office_sought'],
    scope: row.scope as Candidate['scope'],
    candidate_type: row.candidateType as Candidate['candidate_type'],
    province: row.province ?? undefined,
    congressional_district: row.congressionalDistrict ?? undefined,
    city_municipality: row.cityMunicipality ?? undefined,
    is_active_campaign_pinned: row.isActiveCampaignPinned,
    last_verified_at: row.lastVerifiedAt,
    verified_by_desk: row.verifiedByDesk,
    summary_metrics: row.summaryMetrics,
    dossier_items: items,
    challenger_records: row.challengerRecords ?? undefined,
  };
}

function mapEditorRow(row: typeof editors.$inferSelect): EditorProfile {
  return {
    id: row.id,
    uid: row.uid,
    email: row.email,
    role: row.role as EditorRole,
    first_name: row.firstName,
    middle_initial: row.middleInitial,
    last_name: row.lastName,
    pen_name: row.penName,
    display_name: row.displayName,
    mfa_enforced: row.mfaEnforced,
    is_active: row.isActive,
    invited_by_editor_id: row.invitedByEditorId,
    created_at: row.createdAt.toISOString(),
    last_login_at: row.lastLoginAt ? row.lastLoginAt.toISOString() : null,
  };
}

function mapSubmissionRow(
  row: typeof communitySubmissions.$inferSelect
): CommunitySubmission {
  return {
    id: row.id,
    candidate_id: row.candidateId,
    candidate_name: row.candidateName,
    section_type: row.sectionType as DossierSectionType,
    target_claim_title: row.targetClaimTitle ?? undefined,
    summary: row.summary,
    source_url: row.sourceUrl,
    archive_url: row.archiveUrl ?? undefined,
    submitted_at: row.submittedAt,
    status: row.status as CommunitySubmission['status'],
    reviewer_note: row.reviewerNote ?? undefined,
    reviewed_by_editor_id: row.reviewedByEditorId,
  };
}

function sortByBallotRule(list: Candidate[], activeCampaignMode: boolean): Candidate[] {
  return [...list].sort((a, b) => {
    const aPinned = activeCampaignMode && isCandidateCampaignActive(a);
    const bPinned = activeCampaignMode && isCandidateCampaignActive(b);
    if (aPinned !== bPinned) {
      return aPinned ? -1 : 1;
    }
    return a.ballot_number - b.ballot_number;
  });
}

async function recomputeCandidateMetrics(candidateId: string): Promise<void> {
  const rows = await db
    .select()
    .from(dossierItems)
    .where(
      and(
        eq(dossierItems.candidateId, candidateId),
        eq(dossierItems.editorialStatus, 'published'),
        isNull(dossierItems.deletedAt)
      )
    );

  const [cand] = await db
    .select()
    .from(candidates)
    .where(eq(candidates.id, candidateId));
  if (!cand) return;

  const promises = rows.filter((i) => i.sectionType === 'promise');
  const projects = rows.filter((i) => i.sectionType === 'project');
  const flags = rows.filter(
    (i) =>
      i.sectionType === 'audit_controversy' &&
      (i.statusBadge === 'COA Flagged' || i.statusBadge === 'Under Investigation')
  );

  const nextMetrics = { ...cand.summaryMetrics };
  if (promises.length > 0) {
    nextMetrics.promises_total = Math.max(nextMetrics.promises_total, promises.length);
    nextMetrics.promises_completed = promises.filter(
      (p) => p.statusBadge === 'Completed'
    ).length;
  }
  if (projects.length > 0) {
    nextMetrics.projects_completed = projects.filter(
      (p) => p.statusBadge === 'Completed'
    ).length;
    nextMetrics.projects_active = projects.filter(
      (p) => p.statusBadge === 'In Progress'
    ).length;
  }
  nextMetrics.coa_flags_count = flags.length;

  await db
    .update(candidates)
    .set({
      summaryMetrics: nextMetrics,
      lastVerifiedAt: new Date().toISOString().slice(0, 10),
    })
    .where(eq(candidates.id, candidateId));
}

export async function searchLocationsRepo(query: string): Promise<LocationBarangay[]> {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(locations);
    const mapped = rows.map(mapLocationRow);
    const q = query.trim().toLowerCase();
    if (!q) return mapped;
    return mapped.filter(
      (loc) =>
        loc.barangay.toLowerCase().includes(q) ||
        loc.city_municipality.toLowerCase().includes(q) ||
        loc.congressional_district.toLowerCase().includes(q) ||
        loc.province.toLowerCase().includes(q)
    );
  } catch (error) {
    console.error('searchLocationsRepo failed:', error);
    throw new Error('Failed to load barangay locations.', { cause: error });
  }
}

export async function getBallotRepo(
  locationId: string | null,
  candidateType: 'all' | 'incumbent' | 'challenger',
  activeCampaignMode: boolean
): Promise<BallotLookupResult> {
  try {
    await ensureDatabaseSeeded();
    const allLocs = (await db.select().from(locations)).map(mapLocationRow);
    const location = locationId
      ? allLocs.find((l) => l.id === locationId) ?? null
      : allLocs[0] ?? null;

    const candRows = await db.select().from(candidates);
    const editorRows = await db.select().from(editors);
    const editorsById = new Map(editorRows.map((e) => [e.id, e]));
    const pubItemRows = await db
      .select()
      .from(dossierItems)
      .where(
        and(eq(dossierItems.editorialStatus, 'published'), isNull(dossierItems.deletedAt))
      );

    const itemsByCand = new Map<string, DossierItem[]>();
    for (const r of pubItemRows) {
      const list = itemsByCand.get(r.candidateId) ?? [];
      list.push(mapDossierItemRow(r, editorsById));
      itemsByCand.set(r.candidateId, list);
    }

    const publishedPool = candRows
      .map((c) => mapCandidateRow(c, itemsByCand.get(c.id) ?? []))
      .filter((c) => (candidateType === 'all' ? true : c.candidate_type === candidateType));

    return {
      location,
      national: sortByBallotRule(
        publishedPool.filter((c) => c.scope === 'national'),
        activeCampaignMode
      ),
      provincial: sortByBallotRule(
        publishedPool.filter(
          (c) =>
            c.scope === 'local' &&
            (c.office_sought === 'Governor' ||
              c.office_sought === 'Vice Governor' ||
              c.office_sought === 'Provincial Board') &&
            (!location || c.province === location.province)
        ),
        activeCampaignMode
      ),
      district: sortByBallotRule(
        publishedPool.filter(
          (c) =>
            c.scope === 'local' &&
            c.office_sought === 'District Representative' &&
            (!location || c.congressional_district === location.congressional_district)
        ),
        activeCampaignMode
      ),
      municipal: sortByBallotRule(
        publishedPool.filter(
          (c) =>
            c.scope === 'local' &&
            c.office_sought === 'City/Municipal Mayor' &&
            (!location || c.city_municipality === location.city_municipality)
        ),
        activeCampaignMode
      ),
    };
  } catch (error) {
    console.error('getBallotRepo failed:', error);
    throw new Error('Failed to resolve Barangay-to-Ballot data.', { cause: error });
  }
}

export async function getAllPublishedCandidatesRepo(query?: string): Promise<Candidate[]> {
  try {
    await ensureDatabaseSeeded();
    const candRows = await db.select().from(candidates);
    const editorRows = await db.select().from(editors);
    const editorsById = new Map(editorRows.map((e) => [e.id, e]));
    const pubItems = await db
      .select()
      .from(dossierItems)
      .where(
        and(eq(dossierItems.editorialStatus, 'published'), isNull(dossierItems.deletedAt))
      );

    const map = new Map<string, DossierItem[]>();
    for (const r of pubItems) {
      const list = map.get(r.candidateId) ?? [];
      list.push(mapDossierItemRow(r, editorsById));
      map.set(r.candidateId, list);
    }
    const all = candRows.map((c) => mapCandidateRow(c, map.get(c.id) ?? []));
    const q = (query ?? '').trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (c) =>
        c.full_name.toLowerCase().includes(q) ||
        c.ballot_name.toLowerCase().includes(q) ||
        c.office_sought.toLowerCase().includes(q) ||
        c.party_or_coalition.toLowerCase().includes(q)
    );
  } catch (error) {
    console.error('getAllPublishedCandidatesRepo failed:', error);
    throw new Error('Failed to load candidates.', { cause: error });
  }
}

export async function getCandidateBySlugRepo(
  slug: string
): Promise<{ candidate: Candidate; sources: ArchivedSource[] } | null> {
  try {
    await ensureDatabaseSeeded();
    const [candRow] = await db
      .select()
      .from(candidates)
      .where(eq(candidates.slug, slug));
    if (!candRow) return null;

    const editorRows = await db.select().from(editors);
    const editorsById = new Map(editorRows.map((e) => [e.id, e]));
    const itemRows = await db
      .select()
      .from(dossierItems)
      .where(
        and(
          eq(dossierItems.candidateId, candRow.id),
          eq(dossierItems.editorialStatus, 'published'),
          isNull(dossierItems.deletedAt)
        )
      );
    const mappedItems = itemRows.map((row) => mapDossierItemRow(row, editorsById));
    const usedIds = Array.from(new Set(mappedItems.map((i) => i.source_id)));
    const sourceRows =
      usedIds.length > 0
        ? await db.select().from(sources).where(inArray(sources.id, usedIds))
        : await db.select().from(sources).limit(2);

    return {
      candidate: mapCandidateRow(candRow, mappedItems),
      sources: sourceRows.map(mapSourceRow),
    };
  } catch (error) {
    console.error('getCandidateBySlugRepo failed:', error);
    throw new Error('Failed to load candidate dossier.', { cause: error });
  }
}

export async function getCandidatesForCompareRepo(slugs: string[]): Promise<Candidate[]> {
  try {
    const all = await getAllPublishedCandidatesRepo();
    if (slugs.length === 0) return all.slice(0, 2);
    return all.filter((c) => slugs.includes(c.slug));
  } catch (error) {
    console.error('getCandidatesForCompareRepo failed:', error);
    throw new Error('Failed to load candidates for comparison.', { cause: error });
  }
}

export function getCharterDataRepo() {
  return {
    donors: MOCK_DONOR_LEDGER,
    contextTags: MOCK_CONTEXT_TAG_DEFINITIONS,
    extractionRules: AI_EXTRACTION_GOVERNANCE_RULES,
  };
}

export async function findAndSyncInvitedEditorByToken(
  uid: string,
  email: string
): Promise<EditorProfile | null> {
  try {
    await ensureDatabaseSeeded();
    const normalizedEmail = email.trim().toLowerCase();
    const [existing] = await db
      .select()
      .from(editors)
      .where(eq(editors.email, normalizedEmail));

    if (!existing || !existing.isActive) {
      return null;
    }

    const [updated] = await db
      .update(editors)
      .set({
        uid,
        lastLoginAt: new Date(),
      })
      .where(eq(editors.id, existing.id))
      .returning();

    return mapEditorRow(updated);
  } catch (error) {
    console.error('findAndSyncInvitedEditorByToken failed:', error);
    throw new Error('Failed to verify editorial authorization.', { cause: error });
  }
}

export async function updateEditorOwnNameRepo(
  editorId: number,
  input: {
    firstName?: string;
    middleInitial?: string;
    lastName?: string;
    penName?: string;
  }
): Promise<EditorProfile> {
  try {
    const formatted = formatStandardizedEditorName(input);
    if (!formatted.firstName || !formatted.lastName) {
      throw new Error('First name and last name are required.');
    }
    const [updated] = await db
      .update(editors)
      .set({
        firstName: formatted.firstName,
        middleInitial: formatted.middleInitial,
        lastName: formatted.lastName,
        penName: formatted.penName,
        displayName: formatted.displayName,
      })
      .where(eq(editors.id, editorId))
      .returning();

    await db.insert(editorialAuditLogs).values({
      action: 'editor_profile_update',
      entityType: 'editor',
      entityId: String(editorId),
      verifiedByEditorId: editorId,
      editorDisplayName: updated.displayName,
      details: { display_name: updated.displayName },
    });

    return mapEditorRow(updated);
  } catch (error) {
    console.error('updateEditorOwnNameRepo failed:', error);
    if (error instanceof Error && error.message.includes('required')) {
      throw error;
    }
    throw new Error('Failed to update standardized editor name.', { cause: error });
  }
}

export async function listEditorsRepo(): Promise<EditorProfile[]> {
  try {
    await ensureDatabaseSeeded();
    const rows = await db.select().from(editors).orderBy(editors.id);
    return rows.map(mapEditorRow);
  } catch (error) {
    console.error('listEditorsRepo failed:', error);
    throw new Error('Failed to list editors.', { cause: error });
  }
}

export async function inviteEditorRepo(
  superAdmin: EditorProfile,
  payload: {
    email: string;
    role: EditorRole;
    firstName?: string;
    middleInitial?: string;
    lastName?: string;
    penName?: string;
    mfaEnforced: boolean;
  }
): Promise<EditorProfile> {
  try {
    const email = payload.email.trim().toLowerCase();
    const formatted = formatStandardizedEditorName(payload);
    if (!formatted.firstName || !formatted.lastName) {
      throw new Error('First name and last name are required.');
    }
    const [upserted] = await db
      .insert(editors)
      .values({
        email,
        role: payload.role,
        firstName: formatted.firstName,
        middleInitial: formatted.middleInitial,
        lastName: formatted.lastName,
        penName: formatted.penName,
        displayName: formatted.displayName,
        mfaEnforced: payload.mfaEnforced,
        isActive: true,
        invitedByEditorId: superAdmin.id,
      })
      .onConflictDoUpdate({
        target: editors.email,
        set: {
          role: payload.role,
          firstName: formatted.firstName,
          middleInitial: formatted.middleInitial,
          lastName: formatted.lastName,
          penName: formatted.penName,
          displayName: formatted.displayName,
          mfaEnforced: payload.mfaEnforced,
          isActive: true,
          invitedByEditorId: superAdmin.id,
        },
      })
      .returning();

    await db.insert(editorialAuditLogs).values({
      action: 'editor_invite',
      entityType: 'editor',
      entityId: String(upserted.id),
      verifiedByEditorId: superAdmin.id,
      editorDisplayName: superAdmin.display_name,
      details: {
        invited_email: upserted.email,
        role: upserted.role,
        display_name: upserted.displayName,
        mfa_enforced: upserted.mfaEnforced,
      },
    });

    return mapEditorRow(upserted);
  } catch (error) {
    console.error('inviteEditorRepo failed:', error);
    if (error instanceof Error && error.message.includes('required')) {
      throw error;
    }
    throw new Error('Failed to provision invited editor.', { cause: error });
  }
}

export async function updateEditorRoleRepo(
  superAdmin: EditorProfile,
  targetEditorId: number,
  role: EditorRole
): Promise<EditorProfile> {
  try {
    const [existing] = await db
      .select()
      .from(editors)
      .where(eq(editors.id, targetEditorId));
    if (!existing) throw new Error('Editor not found.');

    const [updated] = await db
      .update(editors)
      .set({ role })
      .where(eq(editors.id, targetEditorId))
      .returning();

    await db.insert(editorialAuditLogs).values({
      action: 'editor_role_change',
      entityType: 'editor',
      entityId: String(updated.id),
      verifiedByEditorId: superAdmin.id,
      editorDisplayName: superAdmin.display_name,
      details: {
        target_email: updated.email,
        previous_role: existing.role,
        new_role: role,
      },
    });

    return mapEditorRow(updated);
  } catch (error) {
    console.error('updateEditorRoleRepo failed:', error);
    throw new Error('Failed to update editor role.', { cause: error });
  }
}

export async function toggleEditorStatusRepo(
  superAdmin: EditorProfile,
  targetEditorId: number,
  isActive: boolean
): Promise<EditorProfile> {
  try {
    const [updated] = await db
      .update(editors)
      .set({ isActive })
      .where(eq(editors.id, targetEditorId))
      .returning();
    if (!updated) throw new Error('Editor not found.');

    await db.insert(editorialAuditLogs).values({
      action: isActive ? 'editor_reactivate' : 'editor_revoke',
      entityType: 'editor',
      entityId: String(updated.id),
      verifiedByEditorId: superAdmin.id,
      editorDisplayName: superAdmin.display_name,
      details: { target_email: updated.email, is_active: isActive },
    });

    return mapEditorRow(updated);
  } catch (error) {
    console.error('toggleEditorStatusRepo failed:', error);
    throw new Error('Failed to update editor access.', { cause: error });
  }
}

export async function createCommunitySubmissionRepo(payload: {
  id: string;
  candidate_id: string;
  candidate_name: string;
  section_type: DossierSectionType;
  target_claim_title?: string;
  summary: string;
  source_url: string;
  archive_url: string;
}): Promise<CommunitySubmission> {
  try {
    await ensureDatabaseSeeded();
    const [inserted] = await db
      .insert(communitySubmissions)
      .values({
        id: payload.id,
        candidateId: payload.candidate_id,
        candidateName: payload.candidate_name,
        sectionType: payload.section_type,
        targetClaimTitle: payload.target_claim_title ?? null,
        summary: payload.summary,
        sourceUrl: payload.source_url,
        archiveUrl: payload.archive_url,
        submittedAt: new Date().toISOString(),
        status: 'pending_review',
      })
      .returning();
    return mapSubmissionRow(inserted);
  } catch (error) {
    console.error('createCommunitySubmissionRepo failed:', error);
    throw new Error('Failed to store community submission.', { cause: error });
  }
}

export async function getEditorialQueueRepo(): Promise<{
  draftItems: Array<DossierItem & { candidate_name: string; candidate_slug: string }>;
  publishedItems: Array<DossierItem & { candidate_name: string; candidate_slug: string }>;
  communitySubmissions: CommunitySubmission[];
  auditLogs: EditorialAuditLogEntry[];
}> {
  try {
    await ensureDatabaseSeeded();
    const candRows = await db.select().from(candidates);
    const candMap = new Map(candRows.map((c) => [c.id, c]));
    const editorRows = await db.select().from(editors);
    const editorsById = new Map(editorRows.map((e) => [e.id, e]));

    const itemRows = await db
      .select()
      .from(dossierItems)
      .where(and(ne(dossierItems.editorialStatus, 'archived'), isNull(dossierItems.deletedAt)));

    const draftItems: Array<DossierItem & { candidate_name: string; candidate_slug: string }> = [];
    const publishedItems: Array<DossierItem & { candidate_name: string; candidate_slug: string }> = [];

    for (const row of itemRows) {
      const cand = candMap.get(row.candidateId);
      const mapped = {
        ...mapDossierItemRow(row, editorsById),
        candidate_name: cand?.fullName ?? 'Unknown Candidate',
        candidate_slug: cand?.slug ?? '',
      };
      if (row.editorialStatus === 'published') {
        publishedItems.push(mapped);
      } else {
        draftItems.push(mapped);
      }
    }

    const subRows = await db.select().from(communitySubmissions);
    const logRows = await db
      .select()
      .from(editorialAuditLogs)
      .orderBy(desc(editorialAuditLogs.createdAt))
      .limit(80);

    return {
      draftItems,
      publishedItems,
      communitySubmissions: subRows.map(mapSubmissionRow),
      auditLogs: logRows.map((l) => {
        const actor = editorsById.get(l.verifiedByEditorId);
        return {
          id: l.id,
          action: l.action,
          entity_type: l.entityType,
          entity_id: l.entityId,
          verified_by_editor_id: l.verifiedByEditorId,
          editor_display_name: actor?.penName?.trim() || actor?.displayName || l.editorDisplayName,
          editor_is_active: actor ? actor.isActive : true,
          details: l.details ?? null,
          created_at: l.createdAt.toISOString(),
        };
      }),
    };
  } catch (error) {
    console.error('getEditorialQueueRepo failed:', error);
    throw new Error('Failed to load Editorial Desk queue.', { cause: error });
  }
}

export async function saveExtractedDraftsRepo(
  editor: EditorProfile,
  candidateId: string,
  source: ArchivedSource,
  extraction: CandidateDossierExtraction
): Promise<DossierItem[]> {
  try {
    await db
      .insert(sources)
      .values({
        id: source.id,
        title: source.title,
        publisher: source.publisher,
        documentType: source.document_type,
        publishedDate: source.published_date,
        originalUrl: source.original_url,
        archiveUrl: source.archive_url,
        snapshotTimestamp: source.snapshot_timestamp,
        isPrimaryLive: source.is_primary_live,
      })
      .onConflictDoNothing();

    const editorAttribution = editor.pen_name?.trim() || editor.display_name;
    const created: DossierItem[] = [];
    for (const ext of extraction.extracted_items) {
      if (!ext.title || !ext.factual_summary) continue;
      const id = `item-ai-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const cleanRecordDate =
        ext.record_date && /^\d{4}-\d{2}-\d{2}$/.test(ext.record_date.trim())
          ? ext.record_date.trim()
          : new Date().toISOString().slice(0, 10);
      const [inserted] = await db
        .insert(dossierItems)
        .values({
          id,
          candidateId,
          sectionType: ext.section_type,
          title: ext.title,
          factualSummary: ext.factual_summary,
          statusBadge: ext.status_badge,
          suggestedContextTag: ext.suggested_context_tag,
          contextNote: ext.context_note,
          budgetPhp: ext.budget_php ? ext.budget_php : null,
          timeline: ext.timeline ? ext.timeline : null,
          recordDate: cleanRecordDate,
          sourceId: source.id,
          sourceUrl: source.original_url,
          archiveUrl: source.archive_url,
          editorialStatus: 'draft',
          authoredByEditorId: editor.id,
          verifiedBy: editorAttribution,
          verifiedByEditorId: editor.id,
          reviewedBy: null,
          reviewedByEditorId: null,
          reviewedAt: null,
          updatedByEditorId: editor.id,
          updatedAt: new Date(),
        })
        .returning();

      await db.insert(editorialAuditLogs).values({
        action: 'extract_draft',
        entityType: 'dossier_item',
        entityId: inserted.id,
        verifiedByEditorId: editor.id,
        editorDisplayName: editorAttribution,
        details: { candidate_id: candidateId, title: inserted.title },
      });

      created.push({
        ...mapDossierItemRow(inserted),
        verified_by: editorAttribution,
        editor_pen_name: editor.pen_name,
      });
    }
    return created;
  } catch (error) {
    console.error('saveExtractedDraftsRepo failed:', error);
    throw new Error('Failed to persist extracted drafts.', { cause: error });
  }
}

export async function createManualDraftRepo(
  editor: EditorProfile,
  candidateId: string,
  source: ArchivedSource,
  input: {
    section_type: DossierSectionType;
    title: string;
    factual_summary: string;
    status_badge: DossierStatusBadge;
    suggested_context_tag: string | null;
    context_note: string | null;
    budget_php: string | null;
    timeline: string | null;
    record_date: string | null;
  }
): Promise<DossierItem> {
  try {
    await ensureDatabaseSeeded();
    await db
      .insert(sources)
      .values({
        id: source.id,
        title: source.title,
        publisher: source.publisher,
        documentType: source.document_type,
        publishedDate: source.published_date,
        originalUrl: source.original_url,
        archiveUrl: source.archive_url,
        snapshotTimestamp: source.snapshot_timestamp,
        isPrimaryLive: source.is_primary_live,
      })
      .onConflictDoNothing();

    const editorAttribution = editor.pen_name?.trim() || editor.display_name;
    const id = `item-human-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const cleanRecordDate =
      input.record_date && /^\d{4}-\d{2}-\d{2}$/.test(input.record_date.trim())
        ? input.record_date.trim()
        : new Date().toISOString().slice(0, 10);

    const [inserted] = await db
      .insert(dossierItems)
      .values({
        id,
        candidateId,
        sectionType: input.section_type,
        title: input.title,
        factualSummary: input.factual_summary,
        statusBadge: input.status_badge,
        suggestedContextTag: input.suggested_context_tag,
        contextNote: input.context_note,
        budgetPhp: input.budget_php,
        timeline: input.timeline,
        recordDate: cleanRecordDate,
        sourceId: source.id,
        sourceUrl: source.original_url,
        archiveUrl: source.archive_url,
        editorialStatus: 'draft',
        authoredByEditorId: editor.id,
        verifiedBy: editorAttribution,
        verifiedByEditorId: editor.id,
        reviewedBy: null,
        reviewedByEditorId: null,
        reviewedAt: null,
        updatedByEditorId: editor.id,
        updatedAt: new Date(),
      })
      .returning();

    await db.insert(editorialAuditLogs).values({
      action: 'manual_draft',
      entityType: 'dossier_item',
      entityId: inserted.id,
      verifiedByEditorId: editor.id,
      editorDisplayName: editorAttribution,
      details: {
        candidate_id: candidateId,
        section_type: inserted.sectionType,
        title: inserted.title,
      },
    });

    return {
      ...mapDossierItemRow(inserted),
      verified_by: editorAttribution,
      editor_pen_name: editor.pen_name,
    };
  } catch (error) {
    console.error('createManualDraftRepo failed:', error);
    throw new Error('Failed to create human-authored draft.', { cause: error });
  }
}

export async function publishOrEditDossierItemRepo(
  editor: EditorProfile,
  itemId: string,
  updates: {
    title: string;
    factual_summary: string;
    status_badge: DossierStatusBadge;
    suggested_context_tag: string | null;
    context_note: string | null;
    record_date?: string | null;
  },
  mode: 'publish' | 'edit' | 'save_draft'
): Promise<DossierItem | null> {
  try {
    const [existing] = await db
      .select()
      .from(dossierItems)
      .where(and(eq(dossierItems.id, itemId), isNull(dossierItems.deletedAt)));
    if (!existing) return null;

    const today = new Date().toISOString().slice(0, 10);
    const editorAttribution = editor.pen_name?.trim() || editor.display_name;
    const nextRecordDate =
      updates.record_date !== undefined ? updates.record_date : existing.recordDate;

    const effectiveMode =
      mode === 'edit' && existing.editorialStatus !== 'published' ? 'save_draft' : mode;

    const isSensitive =
      isSensitiveDossierRecord({
        section_type: existing.sectionType,
        status_badge: existing.statusBadge,
      }) ||
      isSensitiveDossierRecord({
        section_type: existing.sectionType,
        status_badge: updates.status_badge,
      });

    const sameWriter = isSameWriterAsRecord(existing, editor);

    if (effectiveMode === 'save_draft') {
      const [updated] = await db
        .update(dossierItems)
        .set({
          title: updates.title,
          factualSummary: updates.factual_summary,
          statusBadge: updates.status_badge,
          suggestedContextTag: updates.suggested_context_tag,
          contextNote: updates.context_note,
          recordDate: nextRecordDate,
          authoredByEditorId: editor.id,
          verifiedBy: editorAttribution,
          verifiedByEditorId: editor.id,
          reviewedBy: null,
          reviewedByEditorId: null,
          reviewedAt: null,
          updatedByEditorId: editor.id,
          updatedAt: new Date(),
        })
        .where(eq(dossierItems.id, itemId))
        .returning();

      await db.insert(editorialAuditLogs).values({
        action: 'draft_edit',
        entityType: 'dossier_item',
        entityId: updated.id,
        verifiedByEditorId: editor.id,
        editorDisplayName: editorAttribution,
        details: {
          candidate_id: updated.candidateId,
          title: updated.title,
          editorial_status: updated.editorialStatus,
        },
      });

      const editorRows = await db.select().from(editors);
      const editorsById = new Map(editorRows.map((e) => [e.id, e]));
      return mapDossierItemRow(updated, editorsById);
    }

    if (effectiveMode === 'publish' && isSensitive && sameWriter) {
      throw new PeerVerificationError(
        'Two-writer verification required: Sensitive records (active COA Audit Flags, Ombudsman/court cases, or controversies) cannot be verified by the writer who authored them. Another accredited writer must review and verify this entry.'
      );
    }

    if (effectiveMode === 'edit' && isSensitive) {
      const lastTouchedSameWriter =
        sameWriter ||
        (existing.authoredByEditorId == null && existing.updatedByEditorId === editor.id);
      if (lastTouchedSameWriter) {
        throw new PeerVerificationError(
          'Two-writer verification required: Self-verification is disallowed on sensitive records (active COA Audit Flags, Ombudsman/court cases). Another accredited writer must review and apply edits to this record.'
        );
      }
    }

    const existingAuthorId = existing.authoredByEditorId ?? existing.verifiedByEditorId ?? null;
    const verifiedByAnotherWriter = !sameWriter;

    const nextAuthoredById =
      verifiedByAnotherWriter && existingAuthorId !== null ? existingAuthorId : editor.id;
    const nextVerifiedById =
      verifiedByAnotherWriter && existingAuthorId !== null ? existingAuthorId : editor.id;
    const nextVerifiedByText =
      verifiedByAnotherWriter && existing.verifiedBy
        ? existing.verifiedBy
        : editorAttribution;

    const nextReviewedBy = verifiedByAnotherWriter ? editorAttribution : null;
    const nextReviewedById = verifiedByAnotherWriter ? editor.id : null;
    const nextReviewedAt = verifiedByAnotherWriter ? today : null;

    const [updated] = await db
      .update(dossierItems)
      .set({
        title: updates.title,
        factualSummary: updates.factual_summary,
        statusBadge: updates.status_badge,
        suggestedContextTag: updates.suggested_context_tag,
        contextNote: updates.context_note,
        recordDate: nextRecordDate,
        editorialStatus: effectiveMode === 'publish' ? 'published' : existing.editorialStatus,
        authoredByEditorId: nextAuthoredById,
        verifiedBy: nextVerifiedByText,
        verifiedByEditorId: nextVerifiedById,
        verifiedAt: effectiveMode === 'publish' ? today : existing.verifiedAt,
        reviewedBy: nextReviewedBy,
        reviewedByEditorId: nextReviewedById,
        reviewedAt: nextReviewedAt,
        updatedByEditorId: editor.id,
        updatedAt: new Date(),
      })
      .where(eq(dossierItems.id, itemId))
      .returning();

    await db.insert(editorialAuditLogs).values({
      action: effectiveMode,
      entityType: 'dossier_item',
      entityId: updated.id,
      verifiedByEditorId: editor.id,
      editorDisplayName: editorAttribution,
      details: {
        candidate_id: updated.candidateId,
        title: updated.title,
        editorial_status: updated.editorialStatus,
        authored_by_editor_id: nextAuthoredById,
        reviewed_by_editor_id: nextReviewedById,
      },
    });

    await recomputeCandidateMetrics(updated.candidateId);
    const editorRows = await db.select().from(editors);
    const editorsById = new Map(editorRows.map((e) => [e.id, e]));
    return mapDossierItemRow(updated, editorsById);
  } catch (error) {
    if (error instanceof PeerVerificationError) throw error;
    console.error('publishOrEditDossierItemRepo failed:', error);
    throw new Error('Failed to update dossier record.', { cause: error });
  }
}

export async function attachOfficialResponseRepo(
  editor: EditorProfile,
  itemId: string,
  responseEntry: OfficialResponseEntry,
  nextStatusBadge?: DossierStatusBadge
): Promise<DossierItem | null> {
  try {
    const [existing] = await db
      .select()
      .from(dossierItems)
      .where(and(eq(dossierItems.id, itemId), isNull(dossierItems.deletedAt)));
    if (!existing) return null;

    const today = new Date().toISOString().slice(0, 10);
    const editorAttribution = editor.pen_name?.trim() || editor.display_name;
    const sameWriter = isSameWriterAsRecord(existing, editor);
    const authorId = existing.authoredByEditorId ?? existing.verifiedByEditorId ?? null;

    const [updated] = await db
      .update(dossierItems)
      .set({
        officialResponse: responseEntry,
        statusBadge: nextStatusBadge ?? existing.statusBadge,
        authoredByEditorId: !sameWriter && authorId !== null ? authorId : editor.id,
        verifiedBy: !sameWriter && existing.verifiedBy ? existing.verifiedBy : editorAttribution,
        verifiedByEditorId: !sameWriter && authorId !== null ? authorId : editor.id,
        verifiedAt: today,
        reviewedBy: !sameWriter ? editorAttribution : existing.reviewedBy,
        reviewedByEditorId: !sameWriter ? editor.id : existing.reviewedByEditorId,
        reviewedAt: !sameWriter ? today : existing.reviewedAt,
        updatedByEditorId: editor.id,
        updatedAt: new Date(),
      })
      .where(eq(dossierItems.id, itemId))
      .returning();

    await db.insert(editorialAuditLogs).values({
      action: 'official_response_attach',
      entityType: 'dossier_item',
      entityId: updated.id,
      verifiedByEditorId: editor.id,
      editorDisplayName: editorAttribution,
      details: {
        candidate_id: updated.candidateId,
        title: updated.title,
        submitted_by: responseEntry.submitted_by,
        verified_within_48h: responseEntry.verified_within_48h,
        status_badge: updated.statusBadge,
      },
    });

    await recomputeCandidateMetrics(updated.candidateId);
    const editorRows = await db.select().from(editors);
    const editorsById = new Map(editorRows.map((e) => [e.id, e]));
    return mapDossierItemRow(updated, editorsById);
  } catch (error) {
    console.error('attachOfficialResponseRepo failed:', error);
    throw new Error('Failed to attach Official Response statement.', { cause: error });
  }
}

export async function deleteDossierItemRepo(
  editor: EditorProfile,
  itemId: string
): Promise<{
  found: boolean;
  status: 'deleted' | 'pending_second_writer';
  item?: DossierItem;
}> {
  try {
    const [existing] = await db
      .select()
      .from(dossierItems)
      .where(and(eq(dossierItems.id, itemId), isNull(dossierItems.deletedAt)));
    if (!existing) return { found: false, status: 'deleted' };

    const editorAttribution = editor.pen_name?.trim() || editor.display_name;
    const today = new Date().toISOString().slice(0, 10);

    // Unpublished drafts may be removed directly before ever going public
    if (existing.editorialStatus !== 'published') {
      const [deleted] = await db
        .update(dossierItems)
        .set({
          editorialStatus: 'archived',
          pendingAction: null,
          deletedByEditorId: editor.id,
          deletedAt: new Date(),
          updatedByEditorId: editor.id,
          updatedAt: new Date(),
        })
        .where(eq(dossierItems.id, itemId))
        .returning();

      await db.insert(editorialAuditLogs).values({
        action: 'delete',
        entityType: 'dossier_item',
        entityId: deleted.id,
        verifiedByEditorId: editor.id,
        editorDisplayName: editorAttribution,
        details: {
          candidate_id: deleted.candidateId,
          title: deleted.title,
          draft_removed: true,
        },
      });

      return { found: true, status: 'deleted' };
    }

    // Existing published records require two-writer verification to delete
    if (existing.pendingAction !== 'delete') {
      const [requested] = await db
        .update(dossierItems)
        .set({
          pendingAction: 'delete',
          deletionRequestedBy: editorAttribution,
          deletionRequestedByEditorId: editor.id,
          deletionRequestedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(dossierItems.id, itemId))
        .returning();

      await db.insert(editorialAuditLogs).values({
        action: 'delete_request',
        entityType: 'dossier_item',
        entityId: requested.id,
        verifiedByEditorId: editor.id,
        editorDisplayName: editorAttribution,
        details: {
          candidate_id: requested.candidateId,
          title: requested.title,
        },
      });

      const editorRows = await db.select().from(editors);
      const editorsById = new Map(editorRows.map((e) => [e.id, e]));
      return {
        found: true,
        status: 'pending_second_writer',
        item: mapDossierItemRow(requested, editorsById),
      };
    }

    // Confirming an open deletion request: block self-verification
    if (existing.deletionRequestedByEditorId === editor.id) {
      throw new PeerVerificationError(
        'Two-writer verification required: You requested deletion of this published record. A different accredited writer must verify and confirm the deletion.'
      );
    }

    const [deleted] = await db
      .update(dossierItems)
      .set({
        editorialStatus: 'archived',
        pendingAction: null,
        reviewedBy: editorAttribution,
        reviewedByEditorId: editor.id,
        reviewedAt: today,
        deletedByEditorId: editor.id,
        deletedAt: new Date(),
        updatedByEditorId: editor.id,
        updatedAt: new Date(),
      })
      .where(eq(dossierItems.id, itemId))
      .returning();

    await db.insert(editorialAuditLogs).values({
      action: 'delete',
      entityType: 'dossier_item',
      entityId: deleted.id,
      verifiedByEditorId: editor.id,
      editorDisplayName: editorAttribution,
      details: {
        candidate_id: deleted.candidateId,
        title: deleted.title,
        deletion_requested_by_editor_id: existing.deletionRequestedByEditorId,
        confirmed_by_editor_id: editor.id,
      },
    });

    await recomputeCandidateMetrics(deleted.candidateId);
    return { found: true, status: 'deleted' };
  } catch (error) {
    if (error instanceof PeerVerificationError) throw error;
    console.error('deleteDossierItemRepo failed:', error);
    throw new Error('Failed to delete dossier record.', { cause: error });
  }
}

export async function cancelDeleteRequestRepo(
  editor: EditorProfile,
  itemId: string
): Promise<DossierItem | null> {
  try {
    const [existing] = await db
      .select()
      .from(dossierItems)
      .where(and(eq(dossierItems.id, itemId), isNull(dossierItems.deletedAt)));
    if (!existing) return null;

    const editorAttribution = editor.pen_name?.trim() || editor.display_name;
    const [updated] = await db
      .update(dossierItems)
      .set({
        pendingAction: null,
        deletionRequestedBy: null,
        deletionRequestedByEditorId: null,
        deletionRequestedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(dossierItems.id, itemId))
      .returning();

    await db.insert(editorialAuditLogs).values({
      action: 'delete_cancel',
      entityType: 'dossier_item',
      entityId: updated.id,
      verifiedByEditorId: editor.id,
      editorDisplayName: editorAttribution,
      details: {
        candidate_id: updated.candidateId,
        title: updated.title,
      },
    });

    const editorRows = await db.select().from(editors);
    const editorsById = new Map(editorRows.map((e) => [e.id, e]));
    return mapDossierItemRow(updated, editorsById);
  } catch (error) {
    console.error('cancelDeleteRequestRepo failed:', error);
    throw new Error('Failed to cancel deletion request.', { cause: error });
  }
}

export async function decideCommunitySubmissionRepo(
  editor: EditorProfile,
  submissionId: string,
  decision: 'approve' | 'reject',
  archiveUrl?: string,
  reviewerNote?: string
): Promise<{ submission: CommunitySubmission; stagedAsDraft?: boolean } | null> {
  try {
    const [sub] = await db
      .select()
      .from(communitySubmissions)
      .where(eq(communitySubmissions.id, submissionId));
    if (!sub) return null;

    const editorAttribution = editor.pen_name?.trim() || editor.display_name;

    if (decision === 'reject') {
      const [updated] = await db
        .update(communitySubmissions)
        .set({
          status: 'rejected',
          reviewerNote: reviewerNote ?? `Rejected by ${editorAttribution}`,
          reviewedByEditorId: editor.id,
          reviewedAt: new Date(),
        })
        .where(eq(communitySubmissions.id, submissionId))
        .returning();

      await db.insert(editorialAuditLogs).values({
        action: 'submission_reject',
        entityType: 'community_submission',
        entityId: updated.id,
        verifiedByEditorId: editor.id,
        editorDisplayName: editorAttribution,
        details: { candidate_id: updated.candidateId },
      });

      return { submission: mapSubmissionRow(updated) };
    }

    const finalArchiveUrl = archiveUrl ?? sub.archiveUrl ?? sub.sourceUrl;
    const isSensitiveSubmission = sub.sectionType === 'audit_controversy';

    const [updated] = await db
      .update(communitySubmissions)
      .set({
        status: 'approved',
        archiveUrl: finalArchiveUrl,
        reviewerNote:
          reviewerNote ??
          (isSensitiveSubmission
            ? `Staged as sensitive draft by ${editorAttribution} (awaiting second-writer review)`
            : `Verified & merged by ${editorAttribution}`),
        reviewedByEditorId: editor.id,
        reviewedAt: new Date(),
      })
      .where(eq(communitySubmissions.id, submissionId))
      .returning();

    const sourceId = `src-comm-${Date.now()}`;
    await db
      .insert(sources)
      .values({
        id: sourceId,
        title: `Community-Submitted Citation (${new URL(sub.sourceUrl).hostname})`,
        publisher: new URL(sub.sourceUrl).hostname,
        documentType: 'News Archive',
        publishedDate: new Date().toISOString().slice(0, 10),
        originalUrl: sub.sourceUrl,
        archiveUrl: finalArchiveUrl,
        snapshotTimestamp: new Date().toISOString(),
        isPrimaryLive: true,
      })
      .onConflictDoNothing();

    const today = new Date().toISOString().slice(0, 10);
    const newItemId = `item-comm-${Date.now()}`;
    await db.insert(dossierItems).values({
      id: newItemId,
      candidateId: sub.candidateId,
      sectionType: sub.sectionType,
      title: sub.targetClaimTitle || 'Community-Submitted Public Record Update',
      factualSummary: sub.summary,
      statusBadge: isSensitiveSubmission ? 'COA Flagged' : 'In Progress',
      suggestedContextTag: null,
      contextNote: `Community-Submitted & Editor-Verified by ${editorAttribution}.`,
      recordDate: today,
      sourceId,
      sourceUrl: sub.sourceUrl,
      archiveUrl: finalArchiveUrl,
      editorialStatus: isSensitiveSubmission ? 'draft' : 'published',
      authoredByEditorId: editor.id,
      verifiedBy: editorAttribution,
      verifiedByEditorId: editor.id,
      verifiedAt: isSensitiveSubmission ? null : today,
      updatedByEditorId: editor.id,
      updatedAt: new Date(),
      communityVerified: true,
    });

    await db.insert(editorialAuditLogs).values({
      action: isSensitiveSubmission ? 'submission_stage_draft' : 'submission_approve',
      entityType: 'community_submission',
      entityId: updated.id,
      verifiedByEditorId: editor.id,
      editorDisplayName: editorAttribution,
      details: {
        candidate_id: updated.candidateId,
        merged_item_id: newItemId,
        staged_as_draft: isSensitiveSubmission,
      },
    });

    if (!isSensitiveSubmission) {
      await recomputeCandidateMetrics(sub.candidateId);
    }
    return { submission: mapSubmissionRow(updated), stagedAsDraft: isSensitiveSubmission };
  } catch (error) {
    console.error('decideCommunitySubmissionRepo failed:', error);
    throw new Error('Failed to process community submission decision.', { cause: error });
  }
}
