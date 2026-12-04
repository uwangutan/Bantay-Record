export type ElectoralScope = 'local' | 'national';

export type OfficeLevel =
  | 'President'
  | 'Vice President'
  | 'Senator'
  | 'Governor'
  | 'Vice Governor'
  | 'Provincial Board'
  | 'District Representative'
  | 'City/Municipal Mayor';

export type CandidateType = 'incumbent' | 'challenger';

export type EditorialStatus = 'draft' | 'in_review' | 'published' | 'archived';

export type DossierSectionType =
  | 'promise'
  | 'project'
  | 'audit_controversy'
  | 'challenger_record';

export type DossierStatusBadge =
  | 'Completed'
  | 'In Progress'
  | 'Stalled'
  | 'Unfulfilled'
  | 'COA Flagged'
  | 'Under Investigation'
  | 'Cleared'
  | 'Candidate-Submitted';

export type DocumentType =
  | 'COA Audit Report'
  | 'Legislative Tracker'
  | 'COMELEC Filing'
  | 'LGU Transparency Portal'
  | 'Court / Ombudsman Record'
  | 'News Archive'
  | 'Registry Record';

export type EditorRole = 'super_admin' | 'editor';

export interface EditorProfile {
  id: number;
  uid: string | null;
  email: string;
  role: EditorRole;
  first_name: string | null;
  middle_initial: string | null;
  last_name: string | null;
  pen_name: string | null;
  display_name: string;
  mfa_enforced: boolean;
  is_active: boolean;
  invited_by_editor_id: number | null;
  created_at: string;
  last_login_at: string | null;
}

export interface EditorialAuditLogEntry {
  id: number;
  action: string;
  entity_type: string;
  entity_id: string;
  verified_by_editor_id: number;
  editor_display_name: string;
  editor_is_active?: boolean;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface LocationBarangay {
  id: string;
  province: string;
  city_municipality: string;
  congressional_district: string;
  barangay: string;
  psgc_code: string;
}

export interface ArchivedSource {
  id: string;
  title: string;
  publisher: string;
  document_type: DocumentType;
  published_date: string;
  original_url: string;
  archive_url: string;
  snapshot_timestamp: string;
  is_primary_live: boolean;
}

export interface OfficialResponseEntry {
  id: string;
  submitted_by: string;
  role_or_counsel: string;
  submitted_at: string;
  summary: string;
  clearance_document_url?: string;
  archive_url?: string;
  verified_within_48h: boolean;
}

export interface DossierItem {
  id: string;
  candidate_id: string;
  section_type: DossierSectionType;
  title: string;
  factual_summary: string;
  status_badge: DossierStatusBadge;
  suggested_context_tag: string | null;
  context_note: string | null;
  budget_php?: string | null;
  timeline?: string | null;
  record_date?: string;
  source_id: string;
  source_url: string;
  archive_url?: string;
  editorial_status: EditorialStatus;
  authored_by_editor_id?: number | null;
  verified_by?: string;
  editor_pen_name?: string | null;
  verified_by_editor_id?: number | null;
  verified_at?: string;
  reviewed_by?: string | null;
  reviewer_pen_name?: string | null;
  reviewed_by_editor_id?: number | null;
  reviewed_at?: string | null;
  pending_action?: 'delete' | null;
  deletion_requested_by?: string | null;
  deletion_requested_by_editor_id?: number | null;
  deletion_requested_at?: string | null;
  updated_by_editor_id?: number | null;
  updated_at?: string;
  community_verified?: boolean;
  official_response?: OfficialResponseEntry | null;
}

export interface ChallengerTierRecord {
  id: string;
  tier: 1 | 2;
  category:
    | 'COMELEC COC'
    | 'SEC / DTI Registry'
    | 'PRC / IBP License'
    | 'Public Court Record'
    | 'Candidate-Submitted Platform / Bio';
  label: string;
  summary: string;
  verification_status:
    | 'Public-Record Baseline'
    | 'Candidate-Submitted Platform / Bio'
    | 'Verified Affiliation';
  verified_affiliation_org?: string | null;
  source_url: string;
  archive_url: string;
}

export interface CandidateSummaryMetrics {
  promises_total: number;
  promises_completed: number;
  projects_active: number;
  projects_completed: number;
  coa_flags_count: number;
  bills_authored?: number;
}

export interface Candidate {
  id: string;
  slug: string;
  ballot_number: number;
  full_name: string;
  ballot_name: string;
  party_or_coalition: string;
  office_sought: OfficeLevel;
  scope: ElectoralScope;
  candidate_type: CandidateType;
  province?: string;
  congressional_district?: string;
  city_municipality?: string;
  is_active_campaign_pinned: boolean;
  last_verified_at: string;
  verified_by_desk: string;
  summary_metrics: CandidateSummaryMetrics;
  dossier_items: DossierItem[];
  challenger_records?: ChallengerTierRecord[];
}

export interface CommunitySubmission {
  id: string;
  candidate_id: string;
  candidate_name: string;
  section_type: DossierSectionType;
  target_claim_title?: string;
  summary: string;
  source_url: string;
  archive_url?: string;
  submitted_at: string;
  status: 'pending_review' | 'approved' | 'rejected';
  reviewer_note?: string;
  reviewed_by_editor_id?: number | null;
}

export interface ExtractedDossierItemPayload {
  section_type: DossierSectionType;
  title: string;
  factual_summary: string;
  status_badge: DossierStatusBadge;
  suggested_context_tag: string | null;
  context_note: string | null;
  budget_php?: string | null;
  timeline?: string | null;
  record_date?: string | null;
  source_url: string;
}

export interface CandidateDossierExtraction {
  candidate_name: string;
  office_sought: string;
  extracted_items: ExtractedDossierItemPayload[];
}

export interface DonorLedgerEntry {
  id: string;
  donor_name: string;
  category: 'Civic Tech Grant' | 'Academic / Media Fellowship' | 'Non-Partisan Foundation' | 'Individual (>₱10,000)';
  amount_php: number;
  fiscal_year: string;
  purpose: string;
}

export interface ContextTagDefinition {
  tag: string;
  definition: string;
  example_trigger: string;
}

export interface BallotLookupResult {
  location: LocationBarangay | null;
  national: Candidate[];
  provincial: Candidate[];
  district: Candidate[];
  municipal: Candidate[];
}
