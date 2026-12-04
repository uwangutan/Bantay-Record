export function isSensitiveDossierRecord(input: {
  section_type?: string | null;
  status_badge?: string | null;
}): boolean {
  return (
    input.section_type === 'audit_controversy' ||
    input.status_badge === 'COA Flagged' ||
    input.status_badge === 'Under Investigation'
  );
}
