import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  ExternalLink,
  Globe,
  History,
  Lock,
  LogOut,
  Pencil,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  attachOfficialResponse,
  decideCommunitySubmission,
  deleteDossierItem,
  discoverCandidateRecords,
  type DiscoveredRecordSource,
  editDossierItem,
  extractWithGemini,
  getAllPublishedCandidates,
  getAuthenticatedEditor,
  getCharterData,
  getEditorialQueue,
  inviteEditor,
  listInvitedEditors,
  publishEditorialDraft,
  rejectEditorialDraft,
  toggleEditorStatus,
  updateEditorProfileName,
  updateEditorRole,
} from '../lib/api';
import { auth, googleAuthProvider } from '../lib/firebase';
import { formatStandardizedEditorName } from '../lib/nameFormat';
import { toPlainLanguageError } from '../lib/plainErrors';
import { Link } from '../lib/router';
import type {
  Candidate,
  CandidateDossierExtraction,
  CommunitySubmission,
  ContextTagDefinition,
  DocumentType,
  DossierItem,
  DossierStatusBadge,
  EditorialAuditLogEntry,
  EditorProfile,
  EditorRole,
} from '../types';

type QueueItemWithCandidate = DossierItem & { candidate_name: string; candidate_slug: string };

const STATUS_BADGES: DossierStatusBadge[] = [
  'Completed',
  'In Progress',
  'Stalled',
  'Unfulfilled',
  'COA Flagged',
  'Under Investigation',
  'Cleared',
  'Candidate-Submitted',
];

const SAMPLE_AUDIT_EXCERPT = `COA Annual Audit Report (CY 2025) — Province of Cebu:
Section 3.2: Audit verification of the Provincial Agricultural Cold-Chain Hub in Carcar City noted ₱11.6M in delayed equipment delivery spanning 90 calendar days. Provincial Engineering records indicate the delay resulted from a Sangguniang Panlalawigan supplemental budget realignment for post-typhoon bridge restoration under Ordinance No. 2025-22. Supplier delivery bonds remained intact.`;

const SAMPLE_OPINIONATED_TEXT = `CORRUPT AND LAZY OFFICIALS AT IT AGAIN?! Shocking outrage over the Cebu City drainage project! Politicians clearly stole or wasted money, even though DPWH Region VII's official Oct 2026 progress bulletin states that Phase 2 of the Guadalupe Riverbox Culvert (₱78.4M) is 65% complete and awaiting National Historical Commission heritage clearance near the old bridge abutment.`;

function DismissibleNotice({
  tone,
  message,
  onDismiss,
}: {
  tone: 'error' | 'success';
  message: string;
  onDismiss: () => void;
}) {
  const isError = tone === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-xs font-medium ${
        isError
          ? 'border-[var(--accent-red)] bg-[var(--bg-surface)] text-[var(--accent-red)]'
          : 'border-[var(--status-verified)] bg-[var(--bg-surface)] text-[var(--status-verified)]'
      }`}
    >
      <div className="flex items-start gap-2 min-w-0">
        {isError ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span className="leading-relaxed">{message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] cursor-pointer"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function formatDateLabel(raw?: string | null): string | null {
  if (!raw) return null;
  return raw.slice(0, 10);
}

export function EditorialDeskPage() {
  const [authReady, setAuthReady] = useState(false);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [editorProfile, setEditorProfile] = useState<EditorProfile | null>(null);
  const [secondFactor, setSecondFactor] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Standardized Name Profile state (Full name required; pen name optional for public attribution)
  const [firstName, setFirstName] = useState('');
  const [middleInitial, setMiddleInitial] = useState('');
  const [lastName, setLastName] = useState('');
  const [penName, setPenName] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  // Super Admin Invite-Only Provisioning state
  const [invitedEditors, setInvitedEditors] = useState<EditorProfile[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<EditorRole>('editor');
  const [inviteFirst, setInviteFirst] = useState('');
  const [inviteMiddle, setInviteMiddle] = useState('');
  const [inviteLast, setInviteLast] = useState('');
  const [invitePen, setInvitePen] = useState('');
  const [inviteMfa, setInviteMfa] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [updatingRoleId, setUpdatingRoleId] = useState<number | null>(null);
  const [showRevokedAccounts, setShowRevokedAccounts] = useState(false);
  const [auditLogTab, setAuditLogTab] = useState<'active' | 'revoked'>('active');

  // Queue & Workbench state
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [drafts, setDrafts] = useState<QueueItemWithCandidate[]>([]);
  const [publishedItems, setPublishedItems] = useState<QueueItemWithCandidate[]>([]);
  const [submissions, setSubmissions] = useState<CommunitySubmission[]>([]);
  const [auditLogs, setAuditLogs] = useState<EditorialAuditLogEntry[]>([]);
  const [contextTags, setContextTags] = useState<ContextTagDefinition[]>([]);

  const [extractCandidateId, setExtractCandidateId] = useState('');
  const [extractDocType, setExtractDocType] = useState<DocumentType>('COA Audit Report');
  const [extractSourceUrl, setExtractSourceUrl] = useState(
    'https://www.coa.gov.ph/reports/annual-audit-reports/cebu-province-2025'
  );
  const [extractRawText, setExtractRawText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [lastExtraction, setLastExtraction] = useState<{
    extraction: CandidateDossierExtraction;
    archiveUrl: string;
    scrapedFromUrl?: boolean;
    scrapedVia?: 'live' | 'wayback' | 'manual';
    scrapedChars?: number;
    createdDraftsCount: number;
  } | null>(null);

  const [discoverFocus, setDiscoverFocus] = useState<'all' | 'legislation' | 'projects' | 'audits'>(
    'all'
  );
  const [discovering, setDiscovering] = useState(false);
  const [discoverError, setDiscoverError] = useState<string | null>(null);
  const [discoveredSummary, setDiscoveredSummary] = useState<string | null>(null);
  const [discoveredSources, setDiscoveredSources] = useState<DiscoveredRecordSource[]>([]);
  const [batchScraping, setBatchScraping] = useState(false);

  const [itemEdits, setItemEdits] = useState<
    Record<
      string,
      {
        title: string;
        factual_summary: string;
        status_badge: DossierStatusBadge;
        suggested_context_tag: string;
        context_note: string;
        record_date: string;
      }
    >
  >({});

  const [editingPublishedId, setEditingPublishedId] = useState<string | null>(null);
  const [expandedDraftJsonId, setExpandedDraftJsonId] = useState<string | null>(null);
  const [submissionFilter, setSubmissionFilter] = useState<'pending' | 'all'>('pending');
  const [submissionNotes, setSubmissionNotes] = useState<Record<string, string>>({});
  const [publishedCandidateFilter, setPublishedCandidateFilter] = useState<string>('all');
  const [officialResponseItemId, setOfficialResponseItemId] = useState<string | null>(null);
  const [officialResponseForm, setOfficialResponseForm] = useState<{
    submitted_by: string;
    role_or_counsel: string;
    summary: string;
    clearance_document_url: string;
    verified_within_48h: boolean;
    status_badge: string;
  }>({
    submitted_by: '',
    role_or_counsel: '',
    summary: '',
    clearance_document_url: '',
    verified_within_48h: true,
    status_badge: '',
  });
  const [savingResponse, setSavingResponse] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  const previewOwnDisplayName = useMemo(
    () =>
      formatStandardizedEditorName({
        firstName,
        middleInitial,
        lastName,
        penName,
      }).displayName,
    [firstName, middleInitial, lastName, penName]
  );

  const previewInviteDisplayName = useMemo(
    () =>
      formatStandardizedEditorName({
        firstName: inviteFirst,
        middleInitial: inviteMiddle,
        lastName: inviteLast,
        penName: invitePen,
      }).displayName,
    [inviteFirst, inviteMiddle, inviteLast, invitePen]
  );

  const loadDeskData = useCallback(async (token: string, currentEditor: EditorProfile) => {
    const [queue, cands, charter] = await Promise.all([
      getEditorialQueue(token),
      getAllPublishedCandidates(),
      getCharterData(),
    ]);

    setDrafts(queue.draftItems);
    setPublishedItems(queue.publishedItems);
    setSubmissions(queue.communitySubmissions);
    setAuditLogs(queue.auditLogs);
    setCandidates(cands);
    setContextTags(charter.contextTags);
    setExtractCandidateId((prev) => prev || cands[0]?.id || '');

    if (currentEditor.role === 'super_admin') {
      const roster = await listInvitedEditors(token);
      setInvitedEditors(roster.editors);
    }

    setItemEdits((prev) => {
      const next = { ...prev };
      for (const item of [...queue.draftItems, ...queue.publishedItems]) {
        if (!next[item.id]) {
          next[item.id] = {
            title: item.title,
            factual_summary: item.factual_summary,
            status_badge: item.status_badge,
            suggested_context_tag: item.suggested_context_tag ?? '',
            context_note: item.context_note ?? '',
            record_date: item.record_date ?? '',
          };
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIdToken(null);
        setEditorProfile(null);
        setAuthReady(true);
        return;
      }

      setAuthError(null);
      try {
        const token = await user.getIdToken();
        const verified = await getAuthenticatedEditor(token);
        setIdToken(token);
        setEditorProfile(verified.editor);
        setSecondFactor(verified.firebaseSecondFactor);
        setFirstName(verified.editor.first_name ?? '');
        setMiddleInitial(verified.editor.middle_initial ?? '');
        setLastName(verified.editor.last_name ?? '');
        setPenName(verified.editor.pen_name ?? '');
        await loadDeskData(token, verified.editor);
      } catch (err: unknown) {
        setIdToken(null);
        setEditorProfile(null);
        setAuthError(
          toPlainLanguageError(
            err,
            'Access denied: Your Google account has not been invited or its access was revoked by the Super Admin.'
          )
        );
        await signOut(auth).catch(() => {});
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, [loadDeskData]);

  useEffect(() => {
    if (!authError) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAuthError(null);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [authError]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      setAuthError(
        toPlainLanguageError(err, 'Google sign-in could not be completed. Please try again.')
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOut(auth);
    setIdToken(null);
    setEditorProfile(null);
  };

  const handleSaveOwnName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken) return;
    if (!firstName.trim() || !lastName.trim()) {
      setActionErr('Please enter both your first name and last name. Pen name is optional.');
      return;
    }
    setProfileSaving(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await updateEditorProfileName(idToken, {
        firstName: firstName.trim(),
        middleInitial: middleInitial.trim(),
        lastName: lastName.trim(),
        penName: penName.trim(),
      });
      setEditorProfile(res.editor);
      setFirstName(res.editor.first_name ?? '');
      setMiddleInitial(res.editor.middle_initial ?? '');
      setLastName(res.editor.last_name ?? '');
      setPenName(res.editor.pen_name ?? '');
      setActionMsg(
        `Editor profile saved. Public entry attribution is set to "${res.editor.display_name}".`
      );
      await loadDeskData(idToken, res.editor);
    } catch (err: unknown) {
      setActionErr(toPlainLanguageError(err, 'Could not save your profile name. Please try again.'));
    } finally {
      setProfileSaving(false);
    }
  };

  const handleInviteEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !editorProfile) return;
    if (!inviteFirst.trim() || !inviteLast.trim()) {
      setActionErr('Full name (first name and last name) is required when inviting an editor.');
      return;
    }
    setInviting(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await inviteEditor(idToken, {
        email: inviteEmail.trim(),
        role: inviteRole,
        firstName: inviteFirst.trim(),
        middleInitial: inviteMiddle.trim(),
        lastName: inviteLast.trim(),
        penName: invitePen.trim(),
        mfaEnforced: inviteMfa,
      });
      setActionMsg(
        `Invited ${res.editor.email} as ${res.editor.role === 'super_admin' ? 'Super Admin' : 'Editor'} (Public attribution: ${res.editor.display_name}).`
      );
      setInviteEmail('');
      setInviteFirst('');
      setInviteMiddle('');
      setInviteLast('');
      setInvitePen('');
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(toPlainLanguageError(err, 'Could not invite that editor. Please check the details and try again.'));
    } finally {
      setInviting(false);
    }
  };

  const handleChangeEditorRole = async (targetId: number, nextRole: EditorRole) => {
    if (!idToken || !editorProfile) return;
    setActionErr(null);
    setActionMsg(null);
    setUpdatingRoleId(targetId);
    try {
      const res = await updateEditorRole(idToken, targetId, nextRole);
      setActionMsg(
        `Updated ${res.editor.email} role to ${res.editor.role === 'super_admin' ? 'Super Admin' : 'Editor'}.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(toPlainLanguageError(err, 'Could not change the user role. Please try again.'));
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleToggleEditor = async (targetId: number, nextActive: boolean) => {
    if (!idToken || !editorProfile) return;
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await toggleEditorStatus(idToken, targetId, nextActive);
      setActionMsg(
        nextActive
          ? `Restored access for ${res.editor.email}.`
          : `Revoked access for ${res.editor.email}. Moved to Revoked Accounts.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(toPlainLanguageError(err, 'Could not update editor access. Please try again.'));
    }
  };

  const handleRunExtraction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !editorProfile) return;
    setExtractError(null);
    setLastExtraction(null);
    setExtracting(true);
    try {
      const res = await extractWithGemini(idToken, {
        candidate_id: extractCandidateId,
        source_url: extractSourceUrl,
        raw_text: extractRawText.trim() || undefined,
        document_type: extractDocType,
      });
      setLastExtraction(res);
      setExtractRawText('');
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setExtractError(
        toPlainLanguageError(err, 'Could not extract records from that source. Try pasting a text excerpt manually.')
      );
    } finally {
      setExtracting(false);
    }
  };

  const handleDiscoverRecords = async () => {
    if (!idToken || !extractCandidateId) return;
    setDiscoverError(null);
    setDiscoveredSummary(null);
    setDiscoveredSources([]);
    setDiscovering(true);
    try {
      const res = await discoverCandidateRecords(idToken, {
        candidate_id: extractCandidateId,
        focus: discoverFocus,
      });
      setDiscoveredSummary(res.summary || null);
      setDiscoveredSources(res.discovered);
      if (res.discovered.length === 0) {
        setDiscoverError(
          'No matching public web links were found for this filter. Try another category or enter a source link manually.'
        );
      }
    } catch (err: unknown) {
      setDiscoverError(
        toPlainLanguageError(err, 'Record search could not be completed right now. Please try again.')
      );
    } finally {
      setDiscovering(false);
    }
  };

  const handleScrapeSingleDiscovered = async (src: DiscoveredRecordSource) => {
    if (!idToken || !editorProfile) return;
    setExtractSourceUrl(src.url);
    setExtractDocType(src.suggested_document_type);
    setExtractRawText('');
    setExtractError(null);
    setLastExtraction(null);
    setExtracting(true);
    try {
      const res = await extractWithGemini(idToken, {
        candidate_id: extractCandidateId,
        source_url: src.url,
        document_type: src.suggested_document_type,
      });
      setLastExtraction(res);
      setActionMsg(
        `Scraped ${src.hostname} and staged ${res.createdDraftsCount} draft(s) for review.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setExtractError(
        toPlainLanguageError(err, 'Could not read that source webpage. Try loading the link and pasting an excerpt.')
      );
    } finally {
      setExtracting(false);
    }
  };

  const handleBatchScrapeTopThree = async () => {
    if (!idToken || !editorProfile || discoveredSources.length === 0) return;
    setBatchScraping(true);
    setExtractError(null);
    setActionErr(null);
    const targets = discoveredSources.slice(0, 3);
    let totalCreated = 0;
    let succeededUrls = 0;
    const errors: string[] = [];

    for (const src of targets) {
      try {
        const res = await extractWithGemini(idToken, {
          candidate_id: extractCandidateId,
          source_url: src.url,
          document_type: src.suggested_document_type,
        });
        totalCreated += res.createdDraftsCount;
        succeededUrls += 1;
        setLastExtraction(res);
      } catch (err: unknown) {
        errors.push(`${src.hostname}: ${toPlainLanguageError(err, 'could not read this link')}`);
      }
    }

    await loadDeskData(idToken, editorProfile);
    if (succeededUrls > 0) {
      setActionMsg(
        `Imported ${totalCreated} draft record(s) from ${succeededUrls} of ${targets.length} sources for verification.`
      );
    }
    if (errors.length > 0) {
      setExtractError(`Some links could not be read automatically: ${errors.join(' · ')}`);
    }
    setBatchScraping(false);
  };

  const handlePublishDraft = async (draftId: string) => {
    if (!idToken || !editorProfile) return;
    setActionErr(null);
    setActionMsg(null);
    const edit = itemEdits[draftId];
    if (!edit) return;
    try {
      await publishEditorialDraft(idToken, draftId, {
        title: edit.title,
        factual_summary: edit.factual_summary,
        status_badge: edit.status_badge,
        suggested_context_tag: edit.suggested_context_tag.trim() || null,
        context_note: edit.context_note.trim() || null,
        record_date: edit.record_date.trim() || null,
      });
      setActionMsg(
        `Published record under ${editorProfile.pen_name || editorProfile.display_name}.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(toPlainLanguageError(err, 'Could not publish this draft. Please check your entries and try again.'));
    }
  };

  const handleSavePublishedEdit = async (itemId: string) => {
    if (!idToken || !editorProfile) return;
    setActionErr(null);
    setActionMsg(null);
    const edit = itemEdits[itemId];
    if (!edit) return;
    try {
      await editDossierItem(idToken, itemId, {
        title: edit.title,
        factual_summary: edit.factual_summary,
        status_badge: edit.status_badge,
        suggested_context_tag: edit.suggested_context_tag.trim() || null,
        context_note: edit.context_note.trim() || null,
        record_date: edit.record_date.trim() || null,
      });
      setEditingPublishedId(null);
      setActionMsg(
        `Saved edits under ${editorProfile.pen_name || editorProfile.display_name}.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(toPlainLanguageError(err, 'Could not save your edits. Please try again.'));
    }
  };

  const handleDeleteItem = async (itemId: string, isDraft: boolean) => {
    if (!idToken || !editorProfile) return;
    setActionErr(null);
    setActionMsg(null);
    try {
      if (isDraft) {
        await rejectEditorialDraft(idToken, itemId);
      } else {
        await deleteDossierItem(idToken, itemId);
      }
      setActionMsg(
        isDraft
          ? `Removed draft under ${editorProfile.pen_name || editorProfile.display_name}.`
          : `Archived record under ${editorProfile.pen_name || editorProfile.display_name}.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(toPlainLanguageError(err, 'Could not remove that record. Please try again.'));
    }
  };

  const handleSubmissionDecision = async (
    submissionId: string,
    decision: 'approve' | 'reject'
  ) => {
    if (!idToken || !editorProfile) return;
    setActionErr(null);
    setActionMsg(null);
    try {
      const note = submissionNotes[submissionId]?.trim() || undefined;
      await decideCommunitySubmission(idToken, submissionId, decision, note);
      setActionMsg(
        decision === 'approve'
          ? `Community submission verified and merged under ${editorProfile.pen_name || editorProfile.display_name}.`
          : `Community submission rejected and logged under ${editorProfile.pen_name || editorProfile.display_name}.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(toPlainLanguageError(err, 'Could not process that submission. Please try again.'));
    }
  };

  const openOfficialResponsePanel = (item: QueueItemWithCandidate) => {
    if (officialResponseItemId === item.id) {
      setOfficialResponseItemId(null);
      return;
    }
    setEditingPublishedId(null);
    setOfficialResponseItemId(item.id);
    setOfficialResponseForm({
      submitted_by: item.official_response?.submitted_by ?? '',
      role_or_counsel: item.official_response?.role_or_counsel ?? '',
      summary: item.official_response?.summary ?? '',
      clearance_document_url: item.official_response?.clearance_document_url ?? '',
      verified_within_48h: item.official_response?.verified_within_48h ?? true,
      status_badge: '',
    });
  };

  const handleSaveOfficialResponse = async (e: React.FormEvent, itemId: string) => {
    e.preventDefault();
    if (!idToken || !editorProfile) return;
    setSavingResponse(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await attachOfficialResponse(idToken, itemId, {
        submitted_by: officialResponseForm.submitted_by,
        role_or_counsel: officialResponseForm.role_or_counsel,
        summary: officialResponseForm.summary,
        clearance_document_url: officialResponseForm.clearance_document_url.trim() || undefined,
        verified_within_48h: officialResponseForm.verified_within_48h,
        status_badge: officialResponseForm.status_badge
          ? (officialResponseForm.status_badge as DossierStatusBadge)
          : undefined,
      });
      setOfficialResponseItemId(null);
      setItemEdits((prev) => ({
        ...prev,
        [itemId]: {
          title: res.item.title,
          factual_summary: res.item.factual_summary,
          status_badge: res.item.status_badge,
          suggested_context_tag: res.item.suggested_context_tag ?? '',
          context_note: res.item.context_note ?? '',
          record_date: res.item.record_date ?? '',
        },
      }));
      setActionMsg(
        `Official response attached and logged under ${editorProfile.pen_name || editorProfile.display_name}.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(
        toPlainLanguageError(err, 'Could not attach the official response. Please check the fields and try again.')
      );
    } finally {
      setSavingResponse(false);
    }
  };

  const activeEditors = useMemo(
    () => invitedEditors.filter((ed) => ed.is_active),
    [invitedEditors]
  );
  const revokedEditors = useMemo(
    () => invitedEditors.filter((ed) => !ed.is_active),
    [invitedEditors]
  );

  const activeAuditLogs = useMemo(
    () =>
      auditLogs.filter(
        (log) =>
          log.editor_is_active !== false &&
          log.action !== 'editor_revoke' &&
          log.action !== 'editor_reactivate'
      ),
    [auditLogs]
  );
  const revokedAuditLogs = useMemo(
    () =>
      auditLogs.filter(
        (log) =>
          log.editor_is_active === false ||
          log.action === 'editor_revoke' ||
          log.action === 'editor_reactivate'
      ),
    [auditLogs]
  );
  const displayedAuditLogs = auditLogTab === 'active' ? activeAuditLogs : revokedAuditLogs;

  const pendingSubmissions = submissions.filter((s) => s.status === 'pending_review');
  const displayedSubmissions =
    submissionFilter === 'pending' ? pendingSubmissions : submissions;
  const filteredPublishedItems =
    publishedCandidateFilter === 'all'
      ? publishedItems
      : publishedItems.filter((i) => i.candidate_id === publishedCandidateFilter);

  const ownFullName = editorProfile
    ? [
        editorProfile.first_name,
        editorProfile.middle_initial ? `${editorProfile.middle_initial}.` : null,
        editorProfile.last_name,
      ]
        .filter(Boolean)
        .join(' ')
    : '';

  const scrollToDeskSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Invite-Only Human Verification Desk
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
            Editorial Desk Review Queue
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Public registration is disabled. Only Super Admin-provisioned editors with Two-Factor
            Authentication enabled may inspect drafts, modify records, or publish to live dossiers.
          </p>
        </div>

        {editorProfile && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-right text-xs">
              <p className="font-semibold text-[var(--status-verified)]">
                {ownFullName || editorProfile.display_name} · ID #{editorProfile.id}
              </p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                {editorProfile.pen_name ? `Pen Name: ${editorProfile.pen_name} · ` : ''}
                {editorProfile.role === 'super_admin' ? 'Super Admin' : 'Editor'} ·{' '}
                {secondFactor ? `2FA (${secondFactor})` : '2FA Policy Enforced'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-red)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </header>

      {/* Sign-In Failure Dialogue Box */}
      {authError && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="auth-error-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAuthError(null);
          }}
        >
          <div className="w-full max-w-md rounded-md border border-[var(--accent-red)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-red)]"
                  aria-hidden="true"
                />
                <div>
                  <h2
                    id="auth-error-dialog-title"
                    className="font-display text-base font-bold text-[var(--text-primary)]"
                  >
                    Sign-In Could Not Be Completed
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {authError}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                aria-label="Close sign-in error dialog"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex justify-end border-t border-[var(--border-hairline)] pt-3">
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="min-h-[38px] rounded-md bg-[var(--accent-blue)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                OK, Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite-Only Firebase Auth Gate (Zero public signup!) */}
      {!authReady ? (
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
          Verifying Editorial Desk session...
        </div>
      ) : !editorProfile ? (
        <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 text-[var(--accent-blue)] shrink-0" aria-hidden="true" />
            <div className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Invite-Only Editor Authentication (2FA Enforced)
              </h2>
              <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
                Public sign-ups are disabled on this desk. Sign in with a Google account
                pre-approved by the Editorial Lead (with two-factor authentication enabled). Every
                publish, edit, and removal is permanently signed and timestamped in the editorial
                audit log.
              </p>
            </div>
          </div>

          {authError && (
            <DismissibleNotice
              tone="error"
              message={authError}
              onDismiss={() => setAuthError(null)}
            />
          )}

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authBusy}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[var(--accent-blue)] px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {authBusy ? 'Signing In...' : 'Sign In with Pre-Approved Account'}
              </span>
            </button>
            <span className="text-xs text-[var(--text-secondary)]">
              No public registration · Invite-Only Editorial Access
            </span>
          </div>
        </section>
      ) : (
        <>
          {actionMsg && (
            <DismissibleNotice
              tone="success"
              message={actionMsg}
              onDismiss={() => setActionMsg(null)}
            />
          )}
          {actionErr && (
            <DismissibleNotice
              tone="error"
              message={actionErr}
              onDismiss={() => setActionErr(null)}
            />
          )}

          {/* Editorial Queue Status Strip & Section Navigation */}
          <section className="space-y-3">
            <dl className="grid grid-cols-2 divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="p-4">
                <dt className="text-xs font-medium text-[var(--text-secondary)]">
                  AI Drafts Pending
                </dt>
                <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--accent-blue)]">
                  {drafts.length}
                </dd>
              </div>
              <div className="p-4">
                <dt className="text-xs font-medium text-[var(--text-secondary)]">
                  Community URL Queue
                </dt>
                <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                  {pendingSubmissions.length}
                </dd>
              </div>
              <div className="p-4">
                <dt className="text-xs font-medium text-[var(--text-secondary)]">
                  Published Records
                </dt>
                <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--status-verified)]">
                  {publishedItems.length}
                </dd>
              </div>
              <div className="p-4">
                <dt className="text-xs font-medium text-[var(--text-secondary)]">
                  Accountability Log
                </dt>
                <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                  {auditLogs.length}
                </dd>
              </div>
            </dl>

            <nav aria-label="Editorial Desk sections" className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => scrollToDeskSection('desk-extractor')}
                className="min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] whitespace-nowrap cursor-pointer"
              >
                AI Extractor
              </button>
              <button
                type="button"
                onClick={() => scrollToDeskSection('desk-drafts')}
                className="min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] whitespace-nowrap cursor-pointer"
              >
                AI Draft Queue ({drafts.length})
              </button>
              <button
                type="button"
                onClick={() => scrollToDeskSection('desk-community')}
                className="min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] whitespace-nowrap cursor-pointer"
              >
                Community URLs ({pendingSubmissions.length})
              </button>
              <button
                type="button"
                onClick={() => scrollToDeskSection('desk-published')}
                className="min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] whitespace-nowrap cursor-pointer"
              >
                Published &amp; Official Responses
              </button>
              <button
                type="button"
                onClick={() => scrollToDeskSection('desk-audit-log')}
                className="min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] whitespace-nowrap cursor-pointer"
              >
                Audit Log
              </button>
            </nav>
          </section>

          {/* Standardized Editor Name / Pen Name Attribution Form */}
          <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Editor Profile &amp; Public Attribution
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Your full name is required on the Editorial Desk. You may also set an optional Pen
                  Name to display publicly on candidate dossiers instead of your full name.
                </p>
              </div>
              <span className="font-mono text-xs text-[var(--accent-blue)]">
                Public Attribution: {previewOwnDisplayName}
              </span>
            </div>

            <form
              onSubmit={handleSaveOwnName}
              className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
            >
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g., Andrea"
                  className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  M.I. (Opt.)
                </label>
                <input
                  type="text"
                  maxLength={2}
                  value={middleInitial}
                  onChange={(e) => setMiddleInitial(e.target.value)}
                  placeholder="M"
                  className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g., Navarro"
                  className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  Pen Name (Optional)
                </label>
                <input
                  type="text"
                  value={penName}
                  onChange={(e) => setPenName(e.target.value)}
                  placeholder="Shown publicly instead"
                  className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="min-h-[38px] w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-blue)] hover:border-[var(--accent-blue)] cursor-pointer"
                >
                  {profileSaving ? 'Saving...' : 'Save Attribution'}
                </button>
              </div>
            </form>
          </section>

          {/* Super Admin Invite-Only Provisioning Panel */}
          {editorProfile.role === 'super_admin' && (
            <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
              <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Super Admin — Invite-Only Editor Provisioning (RBAC)
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Full name is required for every invited account; Pen Name is optional if the
                    editor prefers not to show their real name publicly.
                  </p>
                </div>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  Public Attribution Preview: {previewInviteDisplayName}
                </span>
              </div>

              <form
                onSubmit={handleInviteEditor}
                className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-4">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    Pre-Approved Google Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="editor@organization.ph"
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={inviteFirst}
                    onChange={(e) => setInviteFirst(e.target.value)}
                    placeholder="First"
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    M.I.
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={inviteMiddle}
                    onChange={(e) => setInviteMiddle(e.target.value)}
                    placeholder="M"
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={inviteLast}
                    onChange={(e) => setInviteLast(e.target.value)}
                    placeholder="Last"
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    Pen Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={invitePen}
                    onChange={(e) => setInvitePen(e.target.value)}
                    placeholder="Shown publicly instead"
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    RBAC Role
                  </label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as EditorRole)}
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                  >
                    <option value="editor">Editor (Verify / Publish / Edit)</option>
                    <option value="super_admin">Super Admin (Full RBAC)</option>
                  </select>
                </div>

                <div className="sm:col-span-5 flex items-center gap-2 min-h-[38px]">
                  <input
                    id="invite-mfa"
                    type="checkbox"
                    checked={inviteMfa}
                    onChange={(e) => setInviteMfa(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <label htmlFor="invite-mfa" className="text-xs text-[var(--text-secondary)]">
                    Mandatory Two-Factor Authentication (2FA) policy enforced
                  </label>
                </div>

                <div className="sm:col-span-4">
                  <button
                    type="submit"
                    disabled={inviting}
                    className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-md bg-[var(--accent-blue)] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{inviting ? 'Provisioning...' : 'Provision Invited Editor'}</span>
                  </button>
                </div>
              </form>

              <div className="space-y-3 border-t border-[var(--border-hairline)] pt-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    Active Accounts ({activeEditors.length})
                  </h3>
                  {revokedEditors.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowRevokedAccounts((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-blue)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <span>Revoked Accounts ({revokedEditors.length})</span>
                      {showRevokedAccounts ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                      <tr>
                        <th className="py-2 pr-3 font-semibold">Editor ID</th>
                        <th className="py-2 pr-3 font-semibold">Email</th>
                        <th className="py-2 pr-3 font-semibold">Full Name</th>
                        <th className="py-2 pr-3 font-semibold">Pen Name</th>
                        <th className="py-2 pr-3 font-semibold">Role</th>
                        <th className="py-2 font-semibold text-right">Access</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {activeEditors.map((ed) => {
                        const edFullName = [
                          ed.first_name,
                          ed.middle_initial ? `${ed.middle_initial}.` : null,
                          ed.last_name,
                        ]
                          .filter(Boolean)
                          .join(' ');
                        const isSelf = ed.id === editorProfile.id;
                        return (
                          <tr key={ed.id}>
                            <td className="py-2 pr-3 font-mono tabular-nums text-[var(--text-primary)]">
                              #{ed.id}
                            </td>
                            <td className="py-2 pr-3 font-mono text-[var(--text-primary)]">
                              {ed.email}
                            </td>
                            <td className="py-2 pr-3 text-[var(--text-primary)]">
                              {edFullName || ed.display_name}
                            </td>
                            <td className="py-2 pr-3 text-[var(--text-secondary)]">
                              {ed.pen_name ? (
                                <span className="font-medium text-[var(--text-primary)]">
                                  {ed.pen_name}
                                </span>
                              ) : (
                                <span className="italic">Using full name</span>
                              )}
                            </td>
                            <td className="py-2 pr-3">
                              {isSelf ? (
                                <span className="font-mono text-[var(--text-secondary)]">
                                  {ed.role === 'super_admin' ? 'Super Admin (You)' : 'Editor (You)'}
                                </span>
                              ) : (
                                <select
                                  aria-label={`Change role for ${ed.email}`}
                                  value={ed.role}
                                  disabled={updatingRoleId === ed.id}
                                  onChange={(e) =>
                                    handleChangeEditorRole(ed.id, e.target.value as EditorRole)
                                  }
                                  className="min-h-[30px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2 py-1 text-xs font-medium text-[var(--text-primary)] disabled:opacity-50"
                                >
                                  <option value="editor">Editor</option>
                                  <option value="super_admin">Super Admin</option>
                                </select>
                              )}
                            </td>
                            <td className="py-2 text-right">
                              {!isSelf && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleEditor(ed.id, false)}
                                  className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-red)] hover:border-[var(--accent-red)] cursor-pointer"
                                >
                                  Revoke
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {showRevokedAccounts && revokedEditors.length > 0 && (
                  <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-2">
                    <h4 className="text-xs font-semibold text-[var(--text-secondary)]">
                      Revoked Accounts ({revokedEditors.length})
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                          <tr>
                            <th className="py-1.5 pr-3 font-semibold">Editor ID</th>
                            <th className="py-1.5 pr-3 font-semibold">Email</th>
                            <th className="py-1.5 pr-3 font-semibold">Full Name</th>
                            <th className="py-1.5 pr-3 font-semibold">Pen Name</th>
                            <th className="py-1.5 pr-3 font-semibold">Role</th>
                            <th className="py-1.5 font-semibold text-right">Access</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-hairline)]">
                          {revokedEditors.map((ed) => {
                            const edFullName = [
                              ed.first_name,
                              ed.middle_initial ? `${ed.middle_initial}.` : null,
                              ed.last_name,
                            ]
                              .filter(Boolean)
                              .join(' ');
                            return (
                              <tr key={ed.id}>
                                <td className="py-2 pr-3 font-mono tabular-nums text-[var(--text-secondary)]">
                                  #{ed.id}
                                </td>
                                <td className="py-2 pr-3 font-mono text-[var(--text-secondary)]">
                                  {ed.email}
                                </td>
                                <td className="py-2 pr-3 text-[var(--text-secondary)]">
                                  {edFullName || ed.display_name}
                                </td>
                                <td className="py-2 pr-3 text-[var(--text-secondary)]">
                                  {ed.pen_name || '—'}
                                </td>
                                <td className="py-2 pr-3 font-mono text-[var(--text-secondary)]">
                                  {ed.role}
                                </td>
                                <td className="py-2 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleEditor(ed.id, true)}
                                    className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--status-verified)] hover:border-[var(--status-verified)] cursor-pointer"
                                  >
                                    Restore
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Gemini Structured Extraction Workbench */}
          <section
            id="desk-extractor"
            className="scroll-mt-24 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4"
          >
            <div className="flex flex-col gap-2 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  AI Structured Record Extractor (Draft-Only Pipeline)
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Extracts source text into the citation-locked CandidateDossierExtraction JSON
                  schema, archives the primary URL via Wayback Machine, and stores drafts in
                  PostgreSQL.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setExtractSourceUrl(
                      'https://www.coa.gov.ph/reports/annual-audit-reports/cebu-province-2025'
                    );
                    setExtractRawText(SAMPLE_AUDIT_EXCERPT);
                  }}
                  className="min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] cursor-pointer"
                >
                  Load Sample COA Audit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExtractSourceUrl(
                      'https://www.cebu.gov.ph/transparency/procurement-q3-2026'
                    );
                    setExtractRawText(SAMPLE_OPINIONATED_TEXT);
                  }}
                  className="min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-blue)] cursor-pointer"
                >
                  Load Biased Text Test (RA 10175)
                </button>
              </div>
            </div>

            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    <Globe className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
                    <span>Auto-Discover Public Records (Google Search Grounding)</span>
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Find verified Republic Acts, filed bills, LGU budgets, and COA reports for the
                    selected candidate, then load or batch-scrape into drafts.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label="Discovery Focus"
                    value={discoverFocus}
                    onChange={(e) =>
                      setDiscoverFocus(
                        e.target.value as 'all' | 'legislation' | 'projects' | 'audits'
                      )
                    }
                    className="min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                  >
                    <option value="all">All Public Records</option>
                    <option value="legislation">Enacted Acts &amp; Bills</option>
                    <option value="projects">Projects &amp; Budgets</option>
                    <option value="audits">COA &amp; Court Audits</option>
                  </select>
                  <button
                    type="button"
                    disabled={discovering || !extractCandidateId}
                    onClick={handleDiscoverRecords}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[var(--accent-blue)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-blue)] hover:bg-[var(--accent-blue)] hover:text-white disabled:opacity-50 cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{discovering ? 'Searching...' : 'Find Primary Sources'}</span>
                  </button>
                </div>
              </div>

              {discoverError && (
                <DismissibleNotice
                  tone="error"
                  message={discoverError}
                  onDismiss={() => setDiscoverError(null)}
                />
              )}

              {discoveredSummary && (
                <p className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {discoveredSummary}
                </p>
              )}

              {discoveredSources.length > 0 && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {discoveredSources.length} Verified Public Source URL(s) Found
                    </span>
                    <button
                      type="button"
                      disabled={batchScraping || extracting}
                      onClick={handleBatchScrapeTopThree}
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded bg-[var(--status-verified)] px-3 py-1 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
                    >
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {batchScraping ? 'Batch Scraping...' : 'Batch Scrape Top 3 to Drafts'}
                      </span>
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--border-hairline)] rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                    {discoveredSources.map((src) => (
                      <div
                        key={src.url}
                        className="flex flex-col gap-2 p-2.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-[var(--text-primary)]">
                              {src.title}
                            </span>
                            <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                              {src.suggested_document_type}
                            </span>
                          </div>
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-blue)] hover:underline break-all"
                          >
                            <span>{src.url}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setExtractSourceUrl(src.url);
                              setExtractDocType(src.suggested_document_type);
                              setExtractRawText('');
                            }}
                            className="min-h-[30px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)] cursor-pointer"
                          >
                            Load URL
                          </button>
                          <button
                            type="button"
                            disabled={extracting || batchScraping}
                            onClick={() => handleScrapeSingleDiscovered(src)}
                            className="min-h-[30px] rounded bg-[var(--accent-blue)] px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-50 cursor-pointer"
                          >
                            Scrape to Drafts
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleRunExtraction} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="ext-candidate"
                    className="block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Target Candidate
                  </label>
                  <select
                    id="ext-candidate"
                    value={extractCandidateId}
                    onChange={(e) => setExtractCandidateId(e.target.value)}
                    className="mt-1.5 w-full min-h-[40px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    {candidates.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name} ({c.office_sought})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ext-doctype"
                    className="block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Primary Document Type
                  </label>
                  <select
                    id="ext-doctype"
                    value={extractDocType}
                    onChange={(e) => setExtractDocType(e.target.value as DocumentType)}
                    className="mt-1.5 w-full min-h-[40px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    <option value="COA Audit Report">COA Audit Report</option>
                    <option value="Legislative Tracker">Legislative Tracker</option>
                    <option value="COMELEC Filing">COMELEC Filing</option>
                    <option value="LGU Transparency Portal">LGU Transparency Portal</option>
                    <option value="Court / Ombudsman Record">Court / Ombudsman Record</option>
                    <option value="News Archive">News Archive</option>
                    <option value="Registry Record">Registry Record</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ext-url"
                    className="block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Primary Source URL (PDF or HTML)
                  </label>
                  <input
                    id="ext-url"
                    type="url"
                    required
                    value={extractSourceUrl}
                    onChange={(e) => setExtractSourceUrl(e.target.value)}
                    placeholder="https://www.coa.gov.ph/..."
                    className="mt-1.5 w-full min-h-[40px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="ext-text"
                    className="block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Source Document Excerpt (Optional)
                  </label>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    Leave blank to auto-fetch PDF/HTML (with automatic Wayback fallback if blocked)
                  </span>
                </div>
                <textarea
                  id="ext-text"
                  rows={4}
                  value={extractRawText}
                  onChange={(e) => setExtractRawText(e.target.value)}
                  placeholder="Optional: paste excerpt to override, or leave empty to scrape the PDF/HTML URL directly..."
                  className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>

              {extractError && (
                <DismissibleNotice
                  tone="error"
                  message={extractError}
                  onDismiss={() => setExtractError(null)}
                />
              )}

              {lastExtraction && (
                <div className="rounded-md border border-[var(--status-verified)] bg-[var(--bg-primary)] p-4 space-y-2">
                  <p className="text-xs font-semibold text-[var(--status-verified)]">
                    Extracted {lastExtraction.createdDraftsCount} draft record(s) into PostgreSQL
                    Review Queue · Wayback Snapshot Assigned
                    {lastExtraction.scrapedFromUrl
                      ? ` · Scraped ${lastExtraction.scrapedChars ?? 0} chars via ${
                          lastExtraction.scrapedVia === 'wayback'
                            ? 'Wayback Machine Fallback'
                            : 'Live Source'
                        }`
                      : ''}
                  </p>
                  <pre className="max-h-56 overflow-auto rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono text-[11px] text-[var(--text-primary)]">
                    {JSON.stringify(lastExtraction.extraction, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex items-center justify-between gap-4">
                <span className="text-xs text-[var(--text-secondary)]">
                  Model: gemini-4-hydrogen · Cap: 45,000 chars · Status: draft
                </span>
                <button
                  type="submit"
                  disabled={extracting || batchScraping}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[var(--accent-blue)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {extracting ? 'Fetching & Extracting...' : 'Scrape & Extract to Draft Queue'}
                  </span>
                </button>
              </div>
            </form>
          </section>

          {/* Pending AI-Extracted Drafts */}
          <section id="desk-drafts" className="scroll-mt-24 space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Pending AI-Extracted Drafts ({drafts.length})
              </h2>
              <span className="text-xs text-[var(--text-secondary)]">
                Inspect AI JSON, Verify Primary Source &amp; Enforce RA 10175
              </span>
            </div>

            {drafts.length === 0 ? (
              <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-secondary)]">
                No pending drafts in the queue. Run the AI Structured Record Extractor above to
                stage new draft items.
              </div>
            ) : (
              <div className="space-y-4">
                {drafts.map((item) => {
                  const edit = itemEdits[item.id] ?? {
                    title: item.title,
                    factual_summary: item.factual_summary,
                    status_badge: item.status_badge,
                    suggested_context_tag: item.suggested_context_tag ?? '',
                    context_note: item.context_note ?? '',
                    record_date: item.record_date ?? '',
                  };
                  const jsonOpen = expandedDraftJsonId === item.id;
                  const draftEditorName =
                    item.editor_pen_name || item.verified_by || editorProfile.display_name;
                  const draftEditedDate = formatDateLabel(item.updated_at);

                  return (
                    <article
                      key={item.id}
                      className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3 text-xs text-[var(--text-secondary)]">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/candidate/${item.candidate_slug}`}
                            className="font-semibold text-[var(--accent-blue)] hover:underline"
                          >
                            {item.candidate_name}
                          </Link>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{item.section_type}</span>
                          {item.budget_php && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[var(--text-primary)]">
                                {item.budget_php}
                              </span>
                            </>
                          )}
                          {item.timeline && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[var(--text-primary)]">{item.timeline}</span>
                            </>
                          )}
                          {item.record_date && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">Occurred: {item.record_date}</span>
                            </>
                          )}
                          {draftEditedDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">Edited: {draftEditedDate}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>
                            Editor:{' '}
                            <strong className="font-semibold text-[var(--text-primary)]">
                              {draftEditorName}
                            </strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[var(--accent-red)]">
                            editorial_status: {item.editorial_status}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 font-mono">
                          <button
                            type="button"
                            onClick={() => setExpandedDraftJsonId(jsonOpen ? null : item.id)}
                            className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-blue)] cursor-pointer"
                          >
                            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{jsonOpen ? 'Hide AI JSON' : 'Inspect AI JSON'}</span>
                          </button>
                          <a
                            href={item.source_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[var(--accent-blue)] hover:underline"
                          >
                            <span>Primary URL</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                          {item.archive_url && (
                            <a
                              href={item.archive_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[var(--status-verified)] hover:underline"
                            >
                              <span>Wayback</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>

                      {jsonOpen && (
                        <pre className="max-h-60 overflow-auto rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-3 font-mono text-[11px] leading-relaxed text-[var(--text-primary)]">
                          {JSON.stringify(
                            {
                              id: item.id,
                              candidate_id: item.candidate_id,
                              section_type: item.section_type,
                              title: item.title,
                              factual_summary: item.factual_summary,
                              status_badge: item.status_badge,
                              budget_php: item.budget_php ?? null,
                              timeline: item.timeline ?? null,
                              record_date: item.record_date ?? null,
                              suggested_context_tag: item.suggested_context_tag,
                              context_note: item.context_note,
                              source_url: item.source_url,
                              archive_url: item.archive_url ?? null,
                              editorial_status: item.editorial_status,
                            },
                            null,
                            2
                          )}
                        </pre>
                      )}

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Neutral Headline
                          </label>
                          <input
                            type="text"
                            value={edit.title}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, title: e.target.value },
                              }))
                            }
                            className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-sm text-[var(--text-primary)]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Strict Attribution Summary (RA 10175)
                          </label>
                          <textarea
                            rows={2}
                            value={edit.factual_summary}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, factual_summary: e.target.value },
                              }))
                            }
                            className="mt-1 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-sm text-[var(--text-primary)]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Status Badge
                          </label>
                          <select
                            value={edit.status_badge}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: {
                                  ...edit,
                                  status_badge: e.target.value as DossierStatusBadge,
                                },
                              }))
                            }
                            className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                          >
                            {STATUS_BADGES.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Standardized Context Tag
                          </label>
                          <select
                            value={edit.suggested_context_tag}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, suggested_context_tag: e.target.value },
                              }))
                            }
                            className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                          >
                            <option value="">None</option>
                            {contextTags.map((t) => (
                              <option key={t.tag} value={t.tag}>
                                {t.tag}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Context Note (External Governance Factors)
                          </label>
                          <input
                            type="text"
                            value={edit.context_note}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, context_note: e.target.value },
                              }))
                            }
                            placeholder="Optional objective explanation"
                            className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Date Occurred (YYYY-MM-DD)
                          </label>
                          <input
                            type="text"
                            value={edit.record_date}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, record_date: e.target.value },
                              }))
                            }
                            placeholder="e.g., 2025-05-12"
                            className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--border-hairline)] pt-3">
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id, true)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-red)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete Draft</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePublishDraft(item.id)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[var(--status-verified)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Verify &amp; Publish to Dossier</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* URL-Gated Community Submissions Queue */}
          <section id="desk-community" className="scroll-mt-24 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  URL-Gated Community Submissions ({pendingSubmissions.length} Pending)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Anti-Brigading Verification Queue · Verified submissions merge directly into live
                  dossiers with Wayback Snapshot
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSubmissionFilter('pending')}
                  className={`min-h-[34px] rounded border px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    submissionFilter === 'pending'
                      ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  Pending ({pendingSubmissions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSubmissionFilter('all')}
                  className={`min-h-[34px] rounded border px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    submissionFilter === 'all'
                      ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  All ({submissions.length})
                </button>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {displayedSubmissions.length === 0 ? (
                <div className="p-6 text-xs text-[var(--text-secondary)]">
                  No community submissions in this view.
                </div>
              ) : (
                displayedSubmissions.map((sub) => (
                  <div key={sub.id} className="p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {sub.candidate_name}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{sub.section_type}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-mono font-semibold ${
                            sub.status === 'approved'
                              ? 'text-[var(--status-verified)]'
                              : sub.status === 'rejected'
                                ? 'text-[var(--accent-red)]'
                                : 'text-[var(--accent-blue)]'
                          }`}
                        >
                          {sub.status}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums">
                        {sub.submitted_at.slice(0, 10)}
                      </span>
                    </div>

                    {sub.target_claim_title && (
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        Target Record: {sub.target_claim_title}
                      </p>
                    )}

                    <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                      {sub.summary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                      <div className="flex flex-wrap items-center gap-3 font-mono">
                        <a
                          href={sub.source_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[var(--accent-blue)] hover:underline"
                        >
                          <span>Source URL</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                        {sub.archive_url && (
                          <a
                            href={sub.archive_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[var(--status-verified)] hover:underline"
                          >
                            <span>Wayback Snapshot</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>

                    {sub.status === 'pending_review' && (
                      <div className="flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-3 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={submissionNotes[sub.id] ?? ''}
                          onChange={(e) =>
                            setSubmissionNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          placeholder="Optional editor verification note..."
                          className="flex-1 min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSubmissionDecision(sub.id, 'reject')}
                            className="min-h-[36px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-red)] cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSubmissionDecision(sub.id, 'approve')}
                            className="min-h-[36px] rounded-md bg-[var(--status-verified)] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            Verify &amp; Merge
                          </button>
                        </div>
                      </div>
                    )}

                    {sub.reviewer_note && (
                      <p className="text-xs text-[var(--text-secondary)]">
                        Reviewer Note: {sub.reviewer_note}
                        {sub.reviewed_by_editor_id
                          ? ` · Editor ID #${sub.reviewed_by_editor_id}`
                          : ''}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Published Records Management & Official Response Statements */}
          <section id="desk-published" className="scroll-mt-24 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Published Dossier Records &amp; Official Responses ({filteredPublishedItems.length})
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Append Official Response Channel (records@domain.ph) clarifications, edit Context
                  Tags, or delete entries with verified_by_editor_id logging
                </p>
              </div>

              <div className="w-full sm:w-64">
                <label htmlFor="published-cand-filter" className="sr-only">
                  Filter published records by candidate
                </label>
                <select
                  id="published-cand-filter"
                  value={publishedCandidateFilter}
                  onChange={(e) => setPublishedCandidateFilter(e.target.value)}
                  className="w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  <option value="all">All Candidates ({publishedItems.length})</option>
                  {candidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {filteredPublishedItems.map((item) => {
                const isEditing = editingPublishedId === item.id;
                const isAttachingResponse = officialResponseItemId === item.id;
                const edit = itemEdits[item.id];
                const editedDate = formatDateLabel(item.updated_at || item.verified_at);
                const itemEditorName = item.editor_pen_name || item.verified_by;
                return (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                          <Link
                            to={`/candidate/${item.candidate_slug}`}
                            className="font-semibold text-[var(--accent-blue)] hover:underline"
                          >
                            {item.candidate_name}
                          </Link>
                          <span aria-hidden="true">·</span>
                          <span>{item.status_badge}</span>
                          {item.record_date && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                Occurred: {item.record_date}
                              </span>
                            </>
                          )}
                          {editedDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                Edited: {editedDate}
                              </span>
                            </>
                          )}
                          {item.official_response && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-blue)]">
                                <Scale className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Official Response Attached
                              </span>
                            </>
                          )}
                          {itemEditorName && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[var(--status-verified)]">
                                Editor:{' '}
                                <strong className="font-semibold">{itemEditorName}</strong>
                              </span>
                            </>
                          )}
                        </div>
                        <p className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openOfficialResponsePanel(item)}
                          className={`inline-flex min-h-[34px] items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            isAttachingResponse
                              ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--accent-blue)] hover:border-[var(--accent-blue)]'
                          }`}
                        >
                          <Scale className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {item.official_response ? 'Edit Official Response' : 'Official Response'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOfficialResponseItemId(null);
                            setEditingPublishedId(isEditing ? null : item.id);
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)] cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id, false)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-red)] hover:border-[var(--accent-red)] cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    {item.official_response && !isAttachingResponse && (
                      <div className="rounded bg-[var(--bg-primary)] p-3 text-xs space-y-1">
                        <p className="font-semibold text-[var(--text-primary)]">
                          {item.official_response.submitted_by} ({item.official_response.role_or_counsel}) ·{' '}
                          <span className="font-mono text-[var(--status-verified)]">
                            {item.official_response.submitted_at}
                            {item.official_response.verified_within_48h ? ' · 48h SLA' : ''}
                          </span>
                        </p>
                        <p className="text-[var(--text-secondary)]">
                          {item.official_response.summary}
                        </p>
                      </div>
                    )}

                    {isAttachingResponse && (
                      <form
                        onSubmit={(e) => handleSaveOfficialResponse(e, item.id)}
                        className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-3 sm:grid-cols-2"
                      >
                        <div className="sm:col-span-2">
                          <p className="text-xs font-semibold text-[var(--accent-blue)]">
                            Append Official Response Channel Filing (records@domain.ph)
                          </p>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Official / Representative Name
                          </label>
                          <input
                            type="text"
                            required
                            value={officialResponseForm.submitted_by}
                            onChange={(e) =>
                              setOfficialResponseForm((p) => ({
                                ...p,
                                submitted_by: e.target.value,
                              }))
                            }
                            placeholder="e.g., Atty. Ramon D. Mercado"
                            className="mt-1 w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Office Title / Legal Counsel
                          </label>
                          <input
                            type="text"
                            required
                            value={officialResponseForm.role_or_counsel}
                            onChange={(e) =>
                              setOfficialResponseForm((p) => ({
                                ...p,
                                role_or_counsel: e.target.value,
                              }))
                            }
                            placeholder="e.g., Provincial Legal Officer, Cebu"
                            className="mt-1 w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Official Clarification / Clearance Statement (RA 10175 Neutral Summary)
                          </label>
                          <textarea
                            rows={2}
                            required
                            minLength={10}
                            value={officialResponseForm.summary}
                            onChange={(e) =>
                              setOfficialResponseForm((p) => ({ ...p, summary: e.target.value }))
                            }
                            placeholder="Summarize the submitted NSSDC, resolution dismissal, or official clarification..."
                            className="mt-1 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Clearance / Filing Document URL (Optional https://)
                          </label>
                          <input
                            type="url"
                            value={officialResponseForm.clearance_document_url}
                            onChange={(e) =>
                              setOfficialResponseForm((p) => ({
                                ...p,
                                clearance_document_url: e.target.value,
                              }))
                            }
                            placeholder="https://www.coa.gov.ph/..."
                            className="mt-1 w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 font-mono text-xs text-[var(--text-primary)]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Optional Dossier Status Update
                          </label>
                          <select
                            value={officialResponseForm.status_badge}
                            onChange={(e) =>
                              setOfficialResponseForm((p) => ({
                                ...p,
                                status_badge: e.target.value,
                              }))
                            }
                            className="mt-1 w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          >
                            <option value="">Keep current ({item.status_badge})</option>
                            {STATUS_BADGES.map((b) => (
                              <option key={b} value={b}>
                                Set status to: {b}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                          <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                            <input
                              type="checkbox"
                              checked={officialResponseForm.verified_within_48h}
                              onChange={(e) =>
                                setOfficialResponseForm((p) => ({
                                  ...p,
                                  verified_within_48h: e.target.checked,
                                }))
                              }
                              className="h-4 w-4"
                            />
                            <span>Verified &amp; appended within 48-hour SLA</span>
                          </label>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setOfficialResponseItemId(null)}
                              className="min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={savingResponse}
                              className="min-h-[36px] rounded bg-[var(--accent-blue)] px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
                            >
                              {savingResponse
                                ? 'Appending...'
                                : 'Append Official Response & Log Editor ID'}
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    {isEditing && edit && (
                      <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-3 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Headline
                          </label>
                          <input
                            type="text"
                            value={edit.title}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, title: e.target.value },
                              }))
                            }
                            className="mt-1 w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Neutral Summary (RA 10175)
                          </label>
                          <textarea
                            rows={2}
                            value={edit.factual_summary}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, factual_summary: e.target.value },
                              }))
                            }
                            className="mt-1 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Status Badge
                          </label>
                          <select
                            value={edit.status_badge}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: {
                                  ...edit,
                                  status_badge: e.target.value as DossierStatusBadge,
                                },
                              }))
                            }
                            className="mt-1 w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          >
                            {STATUS_BADGES.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Context Tag
                          </label>
                          <select
                            value={edit.suggested_context_tag}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, suggested_context_tag: e.target.value },
                              }))
                            }
                            className="mt-1 w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          >
                            <option value="">None</option>
                            {contextTags.map((t) => (
                              <option key={t.tag} value={t.tag}>
                                {t.tag}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Context Note
                          </label>
                          <input
                            type="text"
                            value={edit.context_note}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, context_note: e.target.value },
                              }))
                            }
                            className="mt-1 w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[var(--text-primary)]">
                            Date Occurred (YYYY-MM-DD)
                          </label>
                          <input
                            type="text"
                            value={edit.record_date}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, record_date: e.target.value },
                              }))
                            }
                            placeholder="e.g., 2025-05-12"
                            className="mt-1 w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 font-mono text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <div className="flex justify-end sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => handleSavePublishedEdit(item.id)}
                            className="min-h-[36px] rounded bg-[var(--accent-blue)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            Save Edit &amp; Log Editor
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* PostgreSQL Internal Audit Accountability Log */}
          <section id="desk-audit-log" className="scroll-mt-24 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Internal Editorial Accountability Log
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAuditLogTab('active')}
                  className={`min-h-[34px] rounded border px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    auditLogTab === 'active'
                      ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  Active Account Logs ({activeAuditLogs.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAuditLogTab('revoked')}
                  className={`min-h-[34px] rounded border px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    auditLogTab === 'revoked'
                      ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  Revoked / Old Account Logs ({revokedAuditLogs.length})
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Timestamp</th>
                    <th className="px-4 py-2.5 font-semibold">Action</th>
                    <th className="px-4 py-2.5 font-semibold">Editor ID</th>
                    <th className="px-4 py-2.5 font-semibold">Editor Attribution</th>
                    <th className="px-4 py-2.5 font-semibold">Entity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {displayedAuditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-4 text-[var(--text-secondary)]">
                        {auditLogTab === 'active'
                          ? 'No active editorial mutations logged yet. Publish, edit, attach an official response, or delete a record to log an accountable audit entry.'
                          : 'No revoked or old account log entries.'}
                      </td>
                    </tr>
                  ) : (
                    displayedAuditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-2.5 font-mono tabular-nums text-[var(--text-secondary)]">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-2.5 font-mono font-semibold text-[var(--text-primary)]">
                          {log.action}
                        </td>
                        <td className="px-4 py-2.5 font-mono tabular-nums text-[var(--accent-blue)]">
                          #{log.verified_by_editor_id}
                        </td>
                        <td className="px-4 py-2.5 text-[var(--text-primary)]">
                          {log.editor_display_name}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[var(--text-secondary)]">
                          {log.entity_type}:{log.entity_id}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
