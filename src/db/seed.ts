import { count } from 'drizzle-orm';
import {
  MOCK_CANDIDATES,
  MOCK_COMMUNITY_SUBMISSIONS,
  MOCK_LOCATIONS,
  MOCK_SOURCES,
} from '../data/mockDb.ts';
import { db } from './index.ts';
import {
  candidates,
  communitySubmissions,
  dossierItems,
  editors,
  locations,
  sources,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureDatabaseSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const [{ value: editorCount }] = await db.select({ value: count() }).from(editors);
      if (editorCount === 0) {
        const superAdminEmail = (
          process.env.SUPER_ADMIN_EMAIL || 'kairiuwangutan@gmail.com'
        )
          .trim()
          .toLowerCase();

        await db
          .insert(editors)
          .values([
            {
              email: superAdminEmail,
              role: 'super_admin',
              firstName: 'Chief',
              middleInitial: null,
              lastName: 'Administrator',
              penName: 'Super Admin',
              displayName: 'Super Admin',
              mfaEnforced: true,
              isActive: true,
            },
            {
              email: 'desk.cebu@bantayrecord.ph',
              role: 'editor',
              firstName: 'Andrea',
              middleInitial: 'M',
              lastName: 'Navarro',
              penName: null,
              displayName: 'Andrea M. Navarro',
              mfaEnforced: true,
              isActive: true,
            },
          ])
          .onConflictDoNothing();
      }

      const [{ value: locCount }] = await db.select({ value: count() }).from(locations);
      if (locCount === 0) {
        await db
          .insert(locations)
          .values(
            MOCK_LOCATIONS.map((loc) => ({
              id: loc.id,
              province: loc.province,
              cityMunicipality: loc.city_municipality,
              congressionalDistrict: loc.congressional_district,
              barangay: loc.barangay,
              psgcCode: loc.psgc_code,
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: srcCount }] = await db.select({ value: count() }).from(sources);
      if (srcCount === 0) {
        await db
          .insert(sources)
          .values(
            MOCK_SOURCES.map((s) => ({
              id: s.id,
              title: s.title,
              publisher: s.publisher,
              documentType: s.document_type,
              publishedDate: s.published_date,
              originalUrl: s.original_url,
              archiveUrl: s.archive_url,
              snapshotTimestamp: s.snapshot_timestamp,
              isPrimaryLive: s.is_primary_live,
            }))
          )
          .onConflictDoNothing();
      }

      const [{ value: candCount }] = await db.select({ value: count() }).from(candidates);
      if (candCount === 0) {
        await db
          .insert(candidates)
          .values(
            MOCK_CANDIDATES.map((c) => ({
              id: c.id,
              slug: c.slug,
              ballotNumber: c.ballot_number,
              fullName: c.full_name,
              ballotName: c.ballot_name,
              partyOrCoalition: c.party_or_coalition,
              officeSought: c.office_sought,
              scope: c.scope,
              candidateType: c.candidate_type,
              province: c.province ?? null,
              congressionalDistrict: c.congressional_district ?? null,
              cityMunicipality: c.city_municipality ?? null,
              isActiveCampaignPinned: c.is_active_campaign_pinned,
              lastVerifiedAt: c.last_verified_at,
              verifiedByDesk: c.verified_by_desk,
              summaryMetrics: c.summary_metrics,
              challengerRecords: c.challenger_records ?? null,
            }))
          )
          .onConflictDoNothing();

        const allItems = MOCK_CANDIDATES.flatMap((c) => c.dossier_items);
        if (allItems.length > 0) {
          await db
            .insert(dossierItems)
            .values(
              allItems.map((i) => ({
                id: i.id,
                candidateId: i.candidate_id,
                sectionType: i.section_type,
                title: i.title,
                factualSummary: i.factual_summary,
                statusBadge: i.status_badge,
                suggestedContextTag: i.suggested_context_tag,
                contextNote: i.context_note,
                budgetPhp: i.budget_php ?? null,
                timeline: i.timeline ?? null,
                recordDate: i.record_date ?? null,
                sourceId: i.source_id,
                sourceUrl: i.source_url,
                archiveUrl: i.archive_url ?? null,
                editorialStatus: i.editorial_status,
                verifiedBy: i.verified_by ?? null,
                verifiedAt: i.verified_at ?? null,
                communityVerified: Boolean(i.community_verified),
                officialResponse: i.official_response ?? null,
              }))
            )
            .onConflictDoNothing();
        }
      }

      const [{ value: subCount }] = await db
        .select({ value: count() })
        .from(communitySubmissions);
      if (subCount === 0) {
        await db
          .insert(communitySubmissions)
          .values(
            MOCK_COMMUNITY_SUBMISSIONS.map((s) => ({
              id: s.id,
              candidateId: s.candidate_id,
              candidateName: s.candidate_name,
              sectionType: s.section_type,
              targetClaimTitle: s.target_claim_title ?? null,
              summary: s.summary,
              sourceUrl: s.source_url,
              archiveUrl: s.archive_url ?? null,
              submittedAt: s.submitted_at,
              status: s.status,
              reviewerNote: s.reviewer_note ?? null,
            }))
          )
          .onConflictDoNothing();
      }
    } catch (error) {
      seedPromise = null;
      console.error('Database seed failed:', error);
      throw new Error('Failed to initialize database records.', { cause: error });
    }
  })();

  return seedPromise;
}
