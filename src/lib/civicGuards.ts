const BLOCKED_EXACT_HOSTS = new Set([
  'localhost',
  'localhost.localdomain',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  '::',
  'metadata.google.internal',
  'metadata',
]);

function normalizeHost(hostname: string): string {
  let host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (host.startsWith('::ffff:')) {
    const mapped = host.slice(7);
    const hexMatch = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i.exec(mapped);
    if (hexMatch) {
      const hi = parseInt(hexMatch[1], 16);
      const lo = parseInt(hexMatch[2], 16);
      host = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
    } else {
      host = mapped;
    }
  }
  return host;
}

function isPrivateIpv4(host: string): boolean {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!match) return false;
  const parts = match.slice(1).map(Number);
  if (parts.some((n) => n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function isPrivateIpv6(host: string): boolean {
  if (!host.includes(':')) return false;
  const normalized = host.toLowerCase();
  if (normalized === '::1' || normalized === '::') return true;
  if (
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('fe80')
  ) {
    return true;
  }
  return false;
}

export function isBlockedCivicHost(hostname: string): boolean {
  const normalized = normalizeHost(hostname);
  if (!normalized || normalized.includes(':') || !normalized.includes('.')) {
    return true;
  }
  if (
    BLOCKED_EXACT_HOSTS.has(normalized) ||
    normalized.endsWith('.local') ||
    normalized.endsWith('.internal') ||
    normalized.endsWith('.localhost')
  ) {
    return true;
  }
  if (isPrivateIpv4(normalized) || isPrivateIpv6(normalized)) {
    return true;
  }
  return false;
}

export function isValidPublicHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    if (isBlockedCivicHost(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

export function resolveWaybackUrl(
  archiveUrl: string | undefined | null,
  sourceUrl: string
): string {
  const trimmedArchive = (archiveUrl ?? '').trim();
  if (trimmedArchive.startsWith('https://web.archive.org/')) {
    return trimmedArchive;
  }
  const trimmedSource = sourceUrl.trim();
  if (!trimmedSource) return 'https://web.archive.org/';
  return `https://web.archive.org/web/*/${trimmedSource}`;
}

const PARTISAN_OR_DEFAMATORY_PATTERNS: RegExp[] = [
  /\bcorrupt\b/i,
  /\bthief\b/i,
  /\bthieves\b/i,
  /\bplunderer\b/i,
  /\bcrook(?:ed)?\b/i,
  /\btrapo\b/i,
  /\blazy\b/i,
  /\bstupid\b/i,
  /\bidiot\b/i,
  /\bliar\b/i,
  /\bscammer\b/i,
  /\bstealing\b/i,
  /\bstole\b/i,
];

const INSTITUTIONAL_ATTRIBUTION_PATTERNS: RegExp[] = [
  /\bCOA\b/i,
  /\bCommission on Audit\b/i,
  /\bDPWH\b/i,
  /\bCOMELEC\b/i,
  /\bOmbudsman\b/i,
  /\bSandiganbayan\b/i,
  /\bSenate\b/i,
  /\bHouse\b/i,
  /\bCongress\b/i,
  /\bSEC\b/i,
  /\bIBP\b/i,
  /\bPRC\b/i,
  /\bCHED\b/i,
  /\bDILG\b/i,
  /\bPhilGEPS\b/i,
  /\bPSA\b/i,
  /\bDOH\b/i,
  /\bDepEd\b/i,
  /\bOrdinance\b/i,
  /\bResolution\b/i,
  /\bSangguniang\b/i,
  /\bProvincial\b/i,
  /\bCity\b/i,
  /\bLGU\b/i,
  /\bTransparency\b/i,
  /\bAccording to\b/i,
  /\bper\b/i,
  /\brecorded\b/i,
  /\breport(?:ed|s)?\b/i,
  /\bverified\b/i,
  /\bfiled\b/i,
  /\bdisclosed\b/i,
  /\bsubmitted\b/i,
  /\bcertified\b/i,
];

export interface Ra10175AuditResult {
  passed: boolean;
  reasons: string[];
}

export function evaluateRa10175Neutrality(input: {
  title: string;
  factual_summary: string;
  source_url: string;
  archive_url?: string | null;
}): Ra10175AuditResult {
  const reasons: string[] = [];
  const combined = `${input.title} ${input.factual_summary}`.trim();

  if (!combined) {
    reasons.push('Empty title or summary.');
  }
  if (/[<>]/.test(combined)) {
    reasons.push('Contains unsanitized HTML angle brackets.');
  }
  for (const pattern of PARTISAN_OR_DEFAMATORY_PATTERNS) {
    if (pattern.test(combined)) {
      reasons.push(`Contains prohibited non-neutral epithet matching ${pattern.source}.`);
    }
  }
  const hasAttribution = INSTITUTIONAL_ATTRIBUTION_PATTERNS.some((p) => p.test(combined));
  if (!hasAttribution) {
    reasons.push('Missing institutional or primary-record attribution phrasing.');
  }
  if (!isValidPublicHttpsUrl(input.source_url)) {
    reasons.push('Missing valid public https:// primary source_url.');
  }
  if (input.archive_url && !input.archive_url.startsWith('https://web.archive.org/')) {
    reasons.push('archive_url does not point to Internet Archive Wayback Machine.');
  }

  return {
    passed: reasons.length === 0,
    reasons,
  };
}
