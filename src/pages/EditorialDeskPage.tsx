import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  History,
  Lock,
  LogOut,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  decideCommunitySubmission,
  deleteDossierItem,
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
} from '../lib/api';
import { auth, googleAuthProvider } from '../lib/firebase';
import { formatStandardizedEditorName } from '../lib/nameFormat';
import { Link } from '../lib/router';
import type {
  Candidate,
  CandidateDossierExtraction,
  CommunitySubmission,
  ContextTagDefinition,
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

export function EditorialDeskPage() {
  const [authReady, setAuthReady] = useState(false);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [editorProfile, setEditorProfile] = useState<EditorProfile | null>(null);
  const [secondFactor, setSecondFactor] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Standardized Name Profile state (all fields optional for Pen Name support)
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

  // Queue & Workbench state
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [drafts, setDrafts] = useState<QueueItemWithCandidate[]>([]);
  const [publishedItems, setPublishedItems] = useState<QueueItemWithCandidate[]>([]);
  const [submissions, setSubmissions] = useState<CommunitySubmission[]>([]);
  const [auditLogs, setAuditLogs] = useState<EditorialAuditLogEntry[]>([]);
  const [contextTags, setContextTags] = useState<ContextTagDefinition[]>([]);

  const [extractCandidateId, setExtractCandidateId] = useState('');
  const [extractSourceUrl, setExtractSourceUrl] = useState(
    'https://www.coa.gov.ph/reports/annual-audit-reports/cebu-province-2025'
  );
  const [extractRawText, setExtractRawText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [lastExtraction, setLastExtraction] = useState<{
    extraction: CandidateDossierExtraction;
    archiveUrl: string;
    createdDraftsCount: number;
  } | null>(null);

  const [itemEdits, setItemEdits] = useState<
    Record<
      string,
      {
        title: string;
        factual_summary: string;
        status_badge: DossierStatusBadge;
        suggested_context_tag: string;
        context_note: string;
      }
    >
  >({});

  const [editingPublishedId, setEditingPublishedId] = useState<string | null>(null);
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
          };
        }
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthError(null);
      if (!user) {
        setIdToken(null);
        setEditorProfile(null);
        setAuthReady(true);
        return;
      }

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
          err instanceof Error
            ? err.message
            : 'Public registration is disabled. Only Super Admin-invited accounts may sign in.'
        );
        await signOut(auth).catch(() => {});
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, [loadDeskData]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in could not be completed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIdToken(null);
    setEditorProfile(null);
  };

  const handleSaveOwnName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken) return;
    setProfileSaving(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await updateEditorProfileName(idToken, {
        firstName,
        middleInitial,
        lastName,
        penName,
      });
      setEditorProfile(res.editor);
      setFirstName(res.editor.first_name ?? '');
      setMiddleInitial(res.editor.middle_initial ?? '');
      setLastName(res.editor.last_name ?? '');
      setPenName(res.editor.pen_name ?? '');
      setActionMsg(`Standardized editor attribution updated to "${res.editor.display_name}".`);
      await loadDeskData(idToken, res.editor);
    } catch (err: unknown) {
      setActionErr(err instanceof Error ? err.message : 'Failed to update name.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleInviteEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idToken || !editorProfile) return;
    setInviting(true);
    setActionErr(null);
    setActionMsg(null);
    try {
      const res = await inviteEditor(idToken, {
        email: inviteEmail,
        role: inviteRole,
        firstName: inviteFirst,
        middleInitial: inviteMiddle,
        lastName: inviteLast,
        penName: invitePen,
        mfaEnforced: inviteMfa,
      });
      setActionMsg(
        `Provisioned invite-only ${res.editor.role} account for ${res.editor.email} (${res.editor.display_name}).`
      );
      setInviteEmail('');
      setInviteFirst('');
      setInviteMiddle('');
      setInviteLast('');
      setInvitePen('');
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(err instanceof Error ? err.message : 'Failed to invite editor.');
    } finally {
      setInviting(false);
    }
  };

  const handleToggleEditor = async (targetId: number, nextActive: boolean) => {
    if (!idToken || !editorProfile) return;
    setActionErr(null);
    try {
      await toggleEditorStatus(idToken, targetId, nextActive);
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(err instanceof Error ? err.message : 'Failed to update editor access.');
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
        raw_text: extractRawText,
      });
      setLastExtraction(res);
      setExtractRawText('');
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setExtractError(err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setExtracting(false);
    }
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
      });
      setActionMsg(
        `Published to PostgreSQL and logged under Editor ID #${editorProfile.id} (${editorProfile.display_name}).`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(err instanceof Error ? err.message : 'Publish failed.');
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
      });
      setEditingPublishedId(null);
      setActionMsg(
        `Edited in PostgreSQL and logged under Editor ID #${editorProfile.id} (${editorProfile.display_name}).`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(err instanceof Error ? err.message : 'Edit failed.');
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
        `Archived/deleted record in PostgreSQL and logged under Editor ID #${editorProfile.id}.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(err instanceof Error ? err.message : 'Delete failed.');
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
      await decideCommunitySubmission(idToken, submissionId, decision);
      setActionMsg(
        decision === 'approve'
          ? `Community submission verified, archived, and merged under Editor ID #${editorProfile.id}.`
          : `Community submission rejected and logged under Editor ID #${editorProfile.id}.`
      );
      await loadDeskData(idToken, editorProfile);
    } catch (err: unknown) {
      setActionErr(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const pendingSubmissions = submissions.filter((s) => s.status === 'pending_review');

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
                {editorProfile.display_name} · ID #{editorProfile.id}
              </p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)]">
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
                Self-registration and public sign-ups are permanently disabled on this route. Sign
                in with a Google account pre-approved by the Super Admin (with Google 2-Step
                Verification / Firebase MFA enabled). Every publish, edit, and deletion is logged in
                PostgreSQL under your internal <span className="font-mono">verified_by_editor_id</span>.
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[var(--accent-red)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--accent-red)]"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{authError}</span>
            </div>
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
              No public registration · Role-Based Access Control (RBAC)
            </span>
          </div>
        </section>
      ) : (
        <>
          {actionMsg && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-md border border-[var(--status-verified)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-medium text-[var(--status-verified)]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{actionMsg}</span>
            </div>
          )}
          {actionErr && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-md border border-[var(--accent-red)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-medium text-[var(--accent-red)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{actionErr}</span>
            </div>
          )}

          {/* Standardized Editor Name / Pen Name Attribution Form */}
          <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Standardized Editor Attribution (Optional Fields / Pen Name)
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Enter structured name parts for automatic formatting (First M. Last), or leave
                  real-name fields blank and provide a Pen Name for public dossier attribution.
                </p>
              </div>
              <span className="font-mono text-xs text-[var(--accent-blue)]">
                Preview: {previewOwnDisplayName}
              </span>
            </div>

            <form
              onSubmit={handleSaveOwnName}
              className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
            >
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  First Name (Optional)
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g., Andrea"
                  className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  M.I. (Optional)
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
                  Last Name (Optional)
                </label>
                <input
                  type="text"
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
                  placeholder="Overrides real name"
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
                    Pre-approve Google accounts to grant Editorial Desk access. Unlisted accounts
                    are rejected automatically.
                  </p>
                </div>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  Formatted Name Preview: {previewInviteDisplayName}
                </span>
              </div>

              <form
                onSubmit={handleInviteEditor}
                className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-4">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    Pre-Approved Google Email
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
                    First (Opt.)
                  </label>
                  <input
                    type="text"
                    value={inviteFirst}
                    onChange={(e) => setInviteFirst(e.target.value)}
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
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    Last (Opt.)
                  </label>
                  <input
                    type="text"
                    value={inviteLast}
                    onChange={(e) => setInviteLast(e.target.value)}
                    className="mt-1 w-full min-h-[38px] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    Pen Name (Opt.)
                  </label>
                  <input
                    type="text"
                    value={invitePen}
                    onChange={(e) => setInvitePen(e.target.value)}
                    placeholder="Optional pen name"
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

              <div className="overflow-x-auto border-t border-[var(--border-hairline)] pt-3">
                <table className="w-full text-left text-xs">
                  <thead className="text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                    <tr>
                      <th className="py-2 pr-3 font-semibold">Editor ID</th>
                      <th className="py-2 pr-3 font-semibold">Email</th>
                      <th className="py-2 pr-3 font-semibold">Display Attribution</th>
                      <th className="py-2 pr-3 font-semibold">Role</th>
                      <th className="py-2 pr-3 font-semibold">Status</th>
                      <th className="py-2 font-semibold text-right">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {invitedEditors.map((ed) => (
                      <tr key={ed.id}>
                        <td className="py-2 pr-3 font-mono tabular-nums text-[var(--text-primary)]">
                          #{ed.id}
                        </td>
                        <td className="py-2 pr-3 font-mono text-[var(--text-primary)]">
                          {ed.email}
                        </td>
                        <td className="py-2 pr-3 text-[var(--text-primary)]">{ed.display_name}</td>
                        <td className="py-2 pr-3 font-mono text-[var(--text-secondary)]">
                          {ed.role}
                        </td>
                        <td className="py-2 pr-3">
                          <span
                            className={
                              ed.is_active
                                ? 'font-medium text-[var(--status-verified)]'
                                : 'font-medium text-[var(--accent-red)]'
                            }
                          >
                            {ed.is_active ? 'Active' : 'Revoked'}
                          </span>
                        </td>
                        <td className="py-2 text-right">
                          {ed.id !== editorProfile.id && (
                            <button
                              type="button"
                              onClick={() => handleToggleEditor(ed.id, !ed.is_active)}
                              className="rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-blue)] cursor-pointer"
                            >
                              {ed.is_active ? 'Revoke' : 'Restore'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Gemini Structured Extraction Workbench */}
          <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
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

            <form onSubmit={handleRunExtraction} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                    htmlFor="ext-url"
                    className="block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Primary Source URL (No-Link-No-Claim Gate)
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
                <label
                  htmlFor="ext-text"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  Source Document Excerpt
                </label>
                <textarea
                  id="ext-text"
                  required
                  rows={4}
                  value={extractRawText}
                  onChange={(e) => setExtractRawText(e.target.value)}
                  placeholder="Paste COA report excerpt, legislative status text, or LGU transparency notice..."
                  className="mt-1.5 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>

              {extractError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[var(--accent-red)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--accent-red)]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{extractError}</span>
                </div>
              )}

              {lastExtraction && (
                <div className="rounded-md border border-[var(--status-verified)] bg-[var(--bg-primary)] p-4 space-y-2">
                  <p className="text-xs font-semibold text-[var(--status-verified)]">
                    Extracted {lastExtraction.createdDraftsCount} draft record(s) into PostgreSQL
                    Review Queue · Wayback Snapshot Assigned
                  </p>
                  <pre className="max-h-56 overflow-auto rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono text-[11px] text-[var(--text-primary)]">
                    {JSON.stringify(lastExtraction.extraction, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex items-center justify-between gap-4">
                <span className="text-xs text-[var(--text-secondary)]">
                  Model: gemini-4-hydrogen · Schema: CandidateDossierExtraction · Status: draft
                </span>
                <button
                  type="submit"
                  disabled={extracting}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[var(--accent-blue)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {extracting ? 'Extracting Structured JSON...' : 'Extract to Draft Queue'}
                  </span>
                </button>
              </div>
            </form>
          </section>

          {/* Pending AI-Extracted Drafts */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Pending AI-Extracted Drafts ({drafts.length})
              </h2>
              <span className="text-xs text-[var(--text-secondary)]">
                Editor Review &amp; RA 10175 Check
              </span>
            </div>

            {drafts.length === 0 ? (
              <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-xs text-[var(--text-secondary)]">
                No pending drafts in the queue.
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
                  };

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
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[var(--accent-red)]">
                            editorial_status: {item.editorial_status}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 font-mono">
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

                        <div className="sm:col-span-2">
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
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                URL-Gated Community Submissions ({pendingSubmissions.length} Pending)
              </h2>
              <span className="text-xs text-[var(--text-secondary)]">
                Anti-Brigading Verification Queue
              </span>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {submissions.map((sub) => (
                <div key={sub.id} className="p-4 space-y-2.5">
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

                  <p className="text-sm leading-relaxed text-[var(--text-primary)]">{sub.summary}</p>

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

                    {sub.status === 'pending_review' && (
                      <div className="flex items-center gap-2">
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
                    )}
                  </div>

                  {sub.reviewer_note && (
                    <p className="text-xs text-[var(--text-secondary)]">
                      Reviewer Note: {sub.reviewer_note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Published Records Management (Edit & Delete with verified_by_editor_id Accountability) */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Published Dossier Records ({publishedItems.length})
              </h2>
              <span className="text-xs text-[var(--text-secondary)]">
                Edit or Delete with Editor ID Audit Logging
              </span>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              {publishedItems.map((item) => {
                const isEditing = editingPublishedId === item.id;
                const edit = itemEdits[item.id];
                return (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                          <span className="font-semibold text-[var(--accent-blue)]">
                            {item.candidate_name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.status_badge}</span>
                          {item.verified_by_editor_id && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[var(--status-verified)]">
                                verified_by_editor_id: #{item.verified_by_editor_id}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPublishedId(isEditing ? null : item.id)
                          }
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

                    {isEditing && edit && (
                      <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-3 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <input
                            type="text"
                            value={edit.title}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, title: e.target.value },
                              }))
                            }
                            className="w-full min-h-[36px] rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <textarea
                            rows={2}
                            value={edit.factual_summary}
                            onChange={(e) =>
                              setItemEdits((prev) => ({
                                ...prev,
                                [item.id]: { ...edit, factual_summary: e.target.value },
                              }))
                            }
                            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <div className="flex justify-end sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => handleSavePublishedEdit(item.id)}
                            className="min-h-[36px] rounded bg-[var(--accent-blue)] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            Save Edit &amp; Log Editor ID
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
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Internal Editorial Accountability Log (PostgreSQL)
              </h2>
            </div>

            <div className="overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Timestamp</th>
                    <th className="px-4 py-2.5 font-semibold">Action</th>
                    <th className="px-4 py-2.5 font-semibold">verified_by_editor_id</th>
                    <th className="px-4 py-2.5 font-semibold">Editor Attribution</th>
                    <th className="px-4 py-2.5 font-semibold">Entity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-4 text-[var(--text-secondary)]">
                        No editorial mutations logged yet. Publish, edit, or delete a record to
                        record an accountable audit entry.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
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
