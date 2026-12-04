import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type {
  CandidateSummaryMetrics,
  ChallengerTierRecord,
  OfficialResponseEntry,
} from '../types/civic.ts';

export const editors = pgTable('editors', {
  id: serial('id').primaryKey(),
  uid: text('uid').unique(),
  email: text('email').notNull().unique(),
  role: text('role').notNull().default('editor'),
  firstName: text('first_name'),
  middleInitial: text('middle_initial'),
  lastName: text('last_name'),
  penName: text('pen_name'),
  displayName: text('display_name').notNull(),
  mfaEnforced: boolean('mfa_enforced').notNull().default(true),
  isActive: boolean('is_active').notNull().default(true),
  invitedByEditorId: integer('invited_by_editor_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  lastLoginAt: timestamp('last_login_at'),
});

export const locations = pgTable('locations', {
  id: text('id').primaryKey(),
  province: text('province').notNull(),
  cityMunicipality: text('city_municipality').notNull(),
  congressionalDistrict: text('congressional_district').notNull(),
  barangay: text('barangay').notNull(),
  psgcCode: text('psgc_code').notNull(),
});

export const candidates = pgTable('candidates', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  ballotNumber: integer('ballot_number').notNull(),
  fullName: text('full_name').notNull(),
  ballotName: text('ballot_name').notNull(),
  partyOrCoalition: text('party_or_coalition').notNull(),
  officeSought: text('office_sought').notNull(),
  scope: text('scope').notNull(),
  candidateType: text('candidate_type').notNull(),
  province: text('province'),
  congressionalDistrict: text('congressional_district'),
  cityMunicipality: text('city_municipality'),
  isActiveCampaignPinned: boolean('is_active_campaign_pinned').notNull().default(false),
  lastVerifiedAt: text('last_verified_at').notNull(),
  verifiedByDesk: text('verified_by_desk').notNull(),
  summaryMetrics: jsonb('summary_metrics').$type<CandidateSummaryMetrics>().notNull(),
  challengerRecords: jsonb('challenger_records').$type<ChallengerTierRecord[] | null>(),
});

export const sources = pgTable('sources', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  publisher: text('publisher').notNull(),
  documentType: text('document_type').notNull(),
  publishedDate: text('published_date').notNull(),
  originalUrl: text('original_url').notNull(),
  archiveUrl: text('archive_url').notNull(),
  snapshotTimestamp: text('snapshot_timestamp').notNull(),
  isPrimaryLive: boolean('is_primary_live').notNull().default(true),
});

export const dossierItems = pgTable('dossier_items', {
  id: text('id').primaryKey(),
  candidateId: text('candidate_id')
    .references(() => candidates.id)
    .notNull(),
  sectionType: text('section_type').notNull(),
  title: text('title').notNull(),
  factualSummary: text('factual_summary').notNull(),
  statusBadge: text('status_badge').notNull(),
  suggestedContextTag: text('suggested_context_tag'),
  contextNote: text('context_note'),
  budgetPhp: text('budget_php'),
  timeline: text('timeline'),
  recordDate: text('record_date'),
  sourceId: text('source_id')
    .references(() => sources.id)
    .notNull(),
  sourceUrl: text('source_url').notNull(),
  archiveUrl: text('archive_url'),
  editorialStatus: text('editorial_status').notNull().default('draft'),
  authoredByEditorId: integer('authored_by_editor_id').references(() => editors.id),
  verifiedBy: text('verified_by'),
  verifiedByEditorId: integer('verified_by_editor_id').references(() => editors.id),
  verifiedAt: text('verified_at'),
  reviewedBy: text('reviewed_by'),
  reviewedByEditorId: integer('reviewed_by_editor_id').references(() => editors.id),
  reviewedAt: text('reviewed_at'),
  pendingAction: text('pending_action'),
  deletionRequestedBy: text('deletion_requested_by'),
  deletionRequestedByEditorId: integer('deletion_requested_by_editor_id').references(() => editors.id),
  deletionRequestedAt: timestamp('deletion_requested_at'),
  updatedByEditorId: integer('updated_by_editor_id').references(() => editors.id),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedByEditorId: integer('deleted_by_editor_id').references(() => editors.id),
  deletedAt: timestamp('deleted_at'),
  communityVerified: boolean('community_verified').notNull().default(false),
  officialResponse: jsonb('official_response').$type<OfficialResponseEntry | null>(),
});

export const communitySubmissions = pgTable('community_submissions', {
  id: text('id').primaryKey(),
  candidateId: text('candidate_id')
    .references(() => candidates.id)
    .notNull(),
  candidateName: text('candidate_name').notNull(),
  sectionType: text('section_type').notNull(),
  targetClaimTitle: text('target_claim_title'),
  summary: text('summary').notNull(),
  sourceUrl: text('source_url').notNull(),
  archiveUrl: text('archive_url'),
  submittedAt: text('submitted_at').notNull(),
  status: text('status').notNull().default('pending_review'),
  reviewerNote: text('reviewer_note'),
  reviewedByEditorId: integer('reviewed_by_editor_id').references(() => editors.id),
  reviewedAt: timestamp('reviewed_at'),
});

export const editorialAuditLogs = pgTable('editorial_audit_logs', {
  id: serial('id').primaryKey(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  verifiedByEditorId: integer('verified_by_editor_id')
    .references(() => editors.id)
    .notNull(),
  editorDisplayName: text('editor_display_name').notNull(),
  details: jsonb('details').$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
